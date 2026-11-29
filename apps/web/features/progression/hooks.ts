"use client"

import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"

import { apiFetch } from "@/lib/api-fetch"
import { apiClient } from "@/lib/hc-client"

import { progressionKeys } from "./keys"
import * as services from "./services"

const api = () => apiClient(apiFetch)

export function usePhotos() {
  return useSuspenseQuery({ queryKey: progressionKeys.list(), queryFn: () => services.listPhotos(api()) })
}

export function usePhotoActions() {
  const queryClient = useQueryClient()
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: progressionKeys.all })
  return {
    create: useMutation({ mutationFn: (input: services.PhotoInput) => services.createPhoto(api(), input), onSuccess }),
    remove: useMutation({ mutationFn: (id: string) => services.deletePhoto(api(), id), onSuccess }),
  }
}
