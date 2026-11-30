import cloudinary
from cloudinary import uploader
import pytest

from app.config import get_config
from app.services import storage


def test_cloudinary_storage_upload_and_delete_use_secure_urls(monkeypatch):
    settings = get_config()
    monkeypatch.setattr(settings, "cloudinary_cloud_name", "test-cloud")
    monkeypatch.setattr(settings, "cloudinary_api_key", "test-key")
    monkeypatch.setattr(settings, "cloudinary_api_secret", "test-secret")
    monkeypatch.setattr(settings, "storage_backend", "cloudinary")

    configured = {}
    uploaded = {}
    deleted = {}

    def fake_config(**kwargs):
        configured.update(kwargs)

    def fake_upload(file, **kwargs):
        uploaded.update(kwargs)
        assert file.read() == b"webp-image-data"
        return {
            "public_id": kwargs["public_id"],
            "secure_url": "https://res.cloudinary.com/test-cloud/image/upload/images/example-sm.webp",
        }

    def fake_destroy(public_id, **kwargs):
        deleted.update({"public_id": public_id, **kwargs})
        return {"result": "ok"}

    monkeypatch.setattr(cloudinary, "config", fake_config)
    monkeypatch.setattr(uploader, "upload", fake_upload)
    monkeypatch.setattr(uploader, "destroy", fake_destroy)
    storage.reset_storage()
    try:
        backend = storage.get_storage()
        stored = backend.put("images/example-sm.webp", b"webp-image-data", "image/webp")
        backend.delete(stored.key)
    finally:
        storage.reset_storage()

    assert configured["secure"] is True
    assert uploaded["public_id"] == "images/example-sm"
    assert uploaded["resource_type"] == "image"
    assert uploaded["format"] == "webp"
    assert stored.url.startswith("https://")
    assert deleted["public_id"] == "images/example-sm"
    assert deleted["invalidate"] is True


def test_cloudinary_storage_rejects_upload_response_without_secure_url(monkeypatch):
    settings = get_config()
    monkeypatch.setattr(settings, "cloudinary_cloud_name", "test-cloud")
    monkeypatch.setattr(settings, "cloudinary_api_key", "test-key")
    monkeypatch.setattr(settings, "cloudinary_api_secret", "test-secret")
    monkeypatch.setattr(cloudinary, "config", lambda **kwargs: None)
    monkeypatch.setattr(uploader, "upload", lambda *args, **kwargs: {})

    backend = storage.CloudinaryStorage()

    with pytest.raises(RuntimeError, match="secure URL"):
        backend.put("images/example-sm.webp", b"webp-image-data", "image/webp")


def test_cloudinary_video_upload_and_delete_use_video_resource_type(monkeypatch):
    settings = get_config()
    monkeypatch.setattr(settings, "cloudinary_cloud_name", "test-cloud")
    monkeypatch.setattr(settings, "cloudinary_api_key", "test-key")
    monkeypatch.setattr(settings, "cloudinary_api_secret", "test-secret")
    uploaded = {}
    deleted = {}
    monkeypatch.setattr(cloudinary, "config", lambda **kwargs: None)

    def fake_upload(file, **kwargs):
        uploaded.update(kwargs)
        assert file.read() == b"mp4-video-data"
        return {"secure_url": "https://res.cloudinary.com/test-cloud/video/upload/videos/example.mp4"}

    def fake_destroy(public_id, **kwargs):
        deleted.update({"public_id": public_id, **kwargs})
        return {"result": "ok"}

    monkeypatch.setattr(uploader, "upload", fake_upload)
    monkeypatch.setattr(uploader, "destroy", fake_destroy)
    backend = storage.CloudinaryStorage()
    stored = backend.put("videos/example.mp4", b"mp4-video-data", "video/mp4")
    backend.delete(stored.key)

    assert uploaded["public_id"] == "videos/example"
    assert uploaded["resource_type"] == "video"
    assert uploaded["format"] == "mp4"
    assert deleted["public_id"] == "videos/example"
    assert deleted["resource_type"] == "video"
