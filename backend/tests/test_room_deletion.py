import pytest

from app import utils


async def test_permanent_delete_removes_unreferenced_archived_room(client, hotel, admin_h):
    room = hotel["rooms"]["101"]
    assert (await client.delete(f"/api/v1/rooms/{room['id']}", headers=admin_h)).status_code == 200

    response = await client.delete(f"/api/v1/rooms/{room['id']}/permanent", headers=admin_h)

    assert response.status_code == 200, response.text
    assert (await client.get(f"/api/v1/rooms/{room['id']}", headers=admin_h)).status_code == 404


@pytest.mark.parametrize(
    ("collection", "reference"),
    [
        ("reservation_rooms", "room_id"),
        ("reservation_rooms", "assignment_history"),
        ("room_nights", "room_id"),
        ("room_blocks", "room_id"),
        ("housekeeping_tasks", "room_id"),
        ("maintenance_requests", "room_ids"),
        ("pricing_rules", "room_id"),
    ],
)
async def test_permanent_delete_preserves_referenced_room(client, hotel, admin_h, db, collection, reference):
    room = hotel["rooms"]["101"]
    assert (await client.delete(f"/api/v1/rooms/{room['id']}", headers=admin_h)).status_code == 200

    if reference == "assignment_history":
        document = {"room_id": "previous-room", "assignment_history": [{"room_id": room["id"]}]}
    elif reference == "room_ids":
        document = {"room_ids": [room["id"]]}
    else:
        document = {reference: room["id"]}
    await getattr(db, collection).insert_one({"_id": utils.new_id(), **document})

    response = await client.delete(f"/api/v1/rooms/{room['id']}/permanent", headers=admin_h)

    assert response.status_code == 409
    assert await db.rooms.find_one({"_id": room["id"]})


async def test_permanent_delete_requires_room_to_be_archived(client, hotel, admin_h, db):
    room = hotel["rooms"]["101"]

    response = await client.delete(f"/api/v1/rooms/{room['id']}/permanent", headers=admin_h)

    assert response.status_code == 409
    assert await db.rooms.find_one({"_id": room["id"]})
