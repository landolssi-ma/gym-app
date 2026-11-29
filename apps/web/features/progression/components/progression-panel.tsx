"use client"

import { useRef, useState } from "react"

import { t } from "@workspace/i18n"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Textarea } from "@workspace/ui/components/textarea"
import { useToast } from "@workspace/ui/hooks/use-toast"
import { CameraIcon } from "@workspace/ui/components/icons"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { FeatureBoundary } from "@/components/feature-error"
import { useUpload } from "@/features/files"
import { ApiError } from "@/lib/api-fetch"
import { errorMessage } from "@/lib/errors"

import { usePhotoActions, usePhotos } from "../hooks"
import type { ProgressionPhoto } from "../services"

function useFail() {
  const { toast } = useToast()
  return (err: unknown) => {
    if (err instanceof ApiError && err.status === 402) return
    toast({ title: errorMessage(err instanceof ApiError ? err.message : undefined), variant: "destructive" })
  }
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function UploadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const actions = usePhotoActions()
  const upload = useUpload("progression-photo")
  const fail = useFail()
  const fileRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState("")
  const [takenAt, setTakenAt] = useState(today)
  const [file, setFile] = useState<File | null>(null)
  const pending = upload.isPending || actions.create.isPending

  async function handleSave() {
    if (!file) return
    try {
      const { id: fileId } = await upload.mutateAsync(file)
      await actions.create.mutateAsync({ fileId, description: description.trim() || undefined, takenAt })
      setFile(null)
      setDescription("")
      setTakenAt(today())
      onClose()
    } catch (err) {
      fail(err)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("sport.progression.uploadTitle")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="photo-file">{t("sport.progression.upload")}</Label>
            <Input id="photo-file" ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="mt-1" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div>
            <Label htmlFor="photo-date">{t("sport.progression.takenAtLabel")}</Label>
            <Input id="photo-date" type="date" value={takenAt} className="mt-1" onChange={(e) => setTakenAt(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="photo-desc">{t("sport.progression.descriptionLabel")}</Label>
            <Textarea id="photo-desc" value={description} maxLength={500} placeholder={t("sport.progression.descriptionPlaceholder")} className="mt-1" onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>{t("sport.progression.cancel")}</Button>
          <Button onClick={handleSave} disabled={!file || !takenAt || pending}>{t("sport.progression.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PhotoCard({ photo, onError }: { photo: ProgressionPhoto; onError: (err: unknown) => void }) {
  const actions = usePhotoActions()
  return (
    <div className="group relative overflow-hidden rounded-panel border border-border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt={photo.description ?? photo.takenAt} className="aspect-square w-full object-cover" />
      <div className="p-2">
        <p className="text-xs font-medium">{photo.takenAt}</p>
        {photo.description && <p className="mt-0.5 truncate text-xs text-muted-foreground">{photo.description}</p>}
      </div>
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <ConfirmDeleteDialog
          trigger={t("sport.progression.delete")}
          title={t("sport.progression.deleteTitle")}
          body={t("sport.progression.deleteBody")}
          confirmLabel={t("sport.progression.delete")}
          value=""
          onConfirm={() => actions.remove.mutateAsync(photo.id).catch(onError)}
        />
      </div>
    </div>
  )
}

function PhotoGrid() {
  const { data } = usePhotos()
  const fail = useFail()

  if (!data.photos.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
        <CameraIcon className="size-10 opacity-40" />
        <p className="text-sm">{t("sport.progression.empty")}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {data.photos.map((p) => <PhotoCard key={p.id} photo={p} onError={fail} />)}
    </div>
  )
}

export function ProgressionPanel() {
  const [dialogOpen, setDialogOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setDialogOpen(true)}>
        <CameraIcon className="mr-2 size-4" />
        {t("sport.progression.upload")}
      </Button>
      <UploadDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <FeatureBoundary skeleton={<Skeleton className="h-96 w-full" />}>
        <PhotoGrid />
      </FeatureBoundary>
    </>
  )
}
