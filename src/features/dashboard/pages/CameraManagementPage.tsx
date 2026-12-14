import { Alert, Switch } from 'antd';
import { Camera, Link2, MapPin, Plus, Radio, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal, StatusTag } from '@/components/ui/OverlayAndDisplay';
import { Select } from '@/components/ui/Select';

interface CameraRecord {
  id: string;
  name: string;
  streamUrl: string;
  location: string;
  description: string;
  source: 'IP Camera' | 'CCTV' | 'Mobile Camera';
  active: boolean;
  linkedAt: string;
}

const STORAGE_KEY = 'saferoad_user_cameras';

function readCameras(): CameraRecord[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as CameraRecord[]) : [];
  } catch {
    return [];
  }
}

export function CameraManagementPage() {
  const [cameras, setCameras] = useState<CameraRecord[]>(readCameras);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    streamUrl: '',
    location: '',
    description: '',
    source: 'IP Camera' as CameraRecord['source'],
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cameras));
  }, [cameras]);

  const resetForm = () => {
    setForm({
      name: '',
      streamUrl: '',
      location: '',
      description: '',
      source: 'IP Camera',
    });
    setError(null);
  };

  const closeModal = () => {
    setOpen(false);
    resetForm();
  };

  const addCamera = () => {
    if (!form.name.trim() || !form.streamUrl.trim() || !form.location.trim()) {
      setError('Camera name, stream URL, and location are required.');
      return;
    }

    const camera: CameraRecord = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      streamUrl: form.streamUrl.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      source: form.source,
      active: true,
      linkedAt: new Date().toISOString(),
    };
    setCameras((current) => [camera, ...current]);
    closeModal();
  };

  const removeCamera = (id: string) => {
    setCameras((current) => current.filter((camera) => camera.id !== id));
  };

  const toggleCamera = (id: string, active: boolean) => {
    setCameras((current) =>
      current.map((camera) => (camera.id === id ? { ...camera, active } : camera)),
    );
  };

  return (
    <PageContainer maxWidth="lg">
      <PageHeader
        title="Camera Management"
        subtitle="Link cameras and manage their monitoring status."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setOpen(true);
            }}
          >
            Link Camera
          </Button>
        }
      />

      {cameras.length === 0 ? (
        <Card>
          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold">No cameras linked</h2>
            <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
              Link your first camera to make it available for detection and monitoring.
            </p>
            <Button
              className="mt-5"
              icon={<Link2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(true);
              }}
            >
              Link Camera
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cameras.map((camera) => (
            <Card key={camera.id} className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
                    <Camera className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">{camera.name}</h2>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{camera.source}</p>
                  </div>
                </div>
                <StatusTag color={camera.active ? 'green' : 'default'}>
                  {camera.active ? 'Active' : 'Inactive'}
                </StatusTag>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
                  <div>
                    <dt className="text-xs text-[var(--color-text-muted)]">Location</dt>
                    <dd>{camera.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Radio className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
                  <div className="min-w-0">
                    <dt className="text-xs text-[var(--color-text-muted)]">Stream URL</dt>
                    <dd className="truncate">{camera.streamUrl}</dd>
                  </div>
                </div>
              </dl>

              {camera.description ? (
                <p className="mt-4 line-clamp-2 text-sm text-[var(--color-text-secondary)]">
                  {camera.description}
                </p>
              ) : null}

              <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <Switch
                    size="small"
                    checked={camera.active}
                    onChange={(checked) => {
                      toggleCamera(camera.id, checked);
                    }}
                    aria-label={`Set ${camera.name} active`}
                  />
                  <span className="text-[var(--color-text-secondary)]">Monitoring</span>
                </div>
                <Button
                  variant="ghost"
                  danger
                  size="small"
                  aria-label={`Remove ${camera.name}`}
                  icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => {
                    removeCamera(camera.id);
                  }}
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        title="Link a camera"
        open={open}
        onCancel={closeModal}
        footer={[
          <Button key="cancel" variant="outline" onClick={closeModal}>
            Cancel
          </Button>,
          <Button key="add" variant="primary" onClick={addCamera}>
            Link Camera
          </Button>,
        ]}
      >
        <div className="space-y-4">
          {error ? <Alert type="error" showIcon title={error} /> : null}
          <label className="block text-sm font-medium">
            Camera name <span className="text-[var(--color-error)]">*</span>
            <Input
              className="mt-1"
              placeholder="Main entrance camera"
              value={form.name}
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }));
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            Stream URL <span className="text-[var(--color-error)]">*</span>
            <Input
              className="mt-1"
              placeholder="rtsp://camera.example/live"
              value={form.streamUrl}
              onChange={(event) => {
                setForm((current) => ({ ...current, streamUrl: event.target.value }));
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            Location <span className="text-[var(--color-error)]">*</span>
            <Input
              className="mt-1"
              placeholder="Building A - Main entrance"
              value={form.location}
              onChange={(event) => {
                setForm((current) => ({ ...current, location: event.target.value }));
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            Camera source
            <Select
              className="mt-1"
              value={form.source}
              options={[
                { label: 'IP Camera', value: 'IP Camera' },
                { label: 'CCTV', value: 'CCTV' },
                { label: 'Mobile Camera', value: 'Mobile Camera' },
              ]}
              onChange={(value) => {
                setForm((current) => ({
                  ...current,
                  source: value,
                }));
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            Description
            <Textarea
              className="mt-1"
              rows={3}
              placeholder="Optional notes about this camera"
              value={form.description}
              onChange={(event) => {
                setForm((current) => ({ ...current, description: event.target.value }));
              }}
            />
          </label>
        </div>
      </Modal>
    </PageContainer>
  );
}
