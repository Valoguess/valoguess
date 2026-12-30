"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Camera, Upload, Trash2, Loader2, Lock } from "lucide-react";
import { uploadUserAvatar, removeUserAvatar } from "@/actions/user";
import { useSession, token } from "@/lib/auth-client";
import { socket, clearCachedSocketToken } from "@/socket";
import { refreshAuth } from "@/socket/emitter";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ImageCropModal } from "./ImageCropModal";

interface ProfileAvatarUploadCardProps {
  isAnonymous: boolean;
  defaultIconPath: string;
}

export function ProfileAvatarUploadCard({
  isAnonymous,
  defaultIconPath,
}: ProfileAvatarUploadCardProps) {
  const { refetch } = useSession();
  const { user, setUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedRawFile, setSelectedRawFile] = useState<File | null>(null);

  const currentAvatar = previewUrl || user?.image || defaultIconPath;
  const hasCustomAvatar = Boolean(previewUrl || user?.image);

  const handleFileSelect = (file: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only image files (JPG, PNG, WEBP, GIF) are allowed.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      toast.error("File exceeds 15 MB limit. Please select a smaller image.");
      return;
    }

    setSelectedRawFile(file);
    setShowCropModal(true);
  };

  const uploadCroppedFile = async (croppedFile: File) => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
    }
    const localUrl = URL.createObjectURL(croppedFile);
    blobUrlRef.current = localUrl;
    setPreviewUrl(localUrl);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", croppedFile);

      const res = await uploadUserAvatar(formData);

      if (!res.success || !res.url) {
        throw new Error(res.error || "Failed to upload avatar.");
      }

      if (user) {
        setUser({
          ...user,
          image: res.url,
        });
      }

      setPreviewUrl(res.url);
      await refetch({ query: { disableCookieCache: true } });
      clearCachedSocketToken();
      if (socket.connected) {
        const { data } = await token();
        if (data?.token) {
          refreshAuth(data.token);
        }
      }
      toast.success("Avatar updated successfully!");
    } catch (err: any) {
      const msg = err?.message || "Failed to upload avatar. Please try again.";
      toast.error(msg);
      setPreviewUrl(null);
    } finally {
      if (blobUrlRef.current === localUrl) {
        URL.revokeObjectURL(localUrl);
        blobUrlRef.current = null;
      }
      setIsUploading(false);
      setSelectedRawFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = async () => {
    if (isRemoving || isUploading) return;
    setIsRemoving(true);

    try {
      await removeUserAvatar();
      if (user) {
        setUser({
          ...user,
          image: null,
        });
      }
      setPreviewUrl(null);
      await refetch({ query: { disableCookieCache: true } });
      clearCachedSocketToken();
      if (socket.connected) {
        const { data } = await token();
        if (data?.token) {
          refreshAuth(data.token);
        }
      }
      toast.info("Custom avatar removed. Using default agent icon.");
    } catch (err: any) {
      const msg = err?.message || "Failed to reset avatar.";
      toast.error(msg);
    } finally {
      setIsRemoving(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isAnonymous || isUploading) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  return (
    <div className="board-tray p-5 sm:p-6 text-left space-y-5 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
            <Camera className="h-4 w-4 text-vg-accent" /> Profile Avatar
          </span>
          <p className="text-xs text-vg-ink-muted leading-relaxed font-body">
            Upload a custom avatar shown across match lobbies, podiums, and friend lists.
          </p>
        </div>

        {isAnonymous && (
          <span className="text-[11px] font-display font-bold text-vg-accent bg-vg-accent/10 px-2.5 py-0.5 rounded-full border border-vg-accent/30 flex items-center gap-1 shrink-0 self-start sm:self-center">
            <Lock className="h-3 w-3" /> Guest account
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pt-1">
        <div className="relative group shrink-0">
          <div className="relative h-24 w-24 rounded-full bg-vg-surface-alt border border-vg-line-strong/40 overflow-hidden shadow-md">
            <Image
              src={currentAvatar}
              alt="Avatar Preview"
              fill
              sizes="96px"
              className="object-cover object-center rounded-full"
              unoptimized={currentAvatar.startsWith("blob:")}
            />

            {isUploading && (
              <div className="absolute inset-0 bg-[#0F1923]/80 flex flex-col items-center justify-center text-white space-y-1">
                <Loader2 className="h-6 w-6 animate-spin text-vg-accent" />
                <span className="text-xs font-body text-white/80">Saving...</span>
              </div>
            )}

            <div className="absolute bottom-1 right-1 h-3.5 w-3.5 bg-mint rounded-full border border-vg-surface" />
          </div>

          {!isAnonymous && !isUploading && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 bg-[#0F1923]/65 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex flex-col items-center justify-center text-white gap-1 cursor-pointer"
              title="Click to change avatar"
            >
              <Camera className="h-5 w-5 text-vg-accent" />
              <span className="text-xs font-display font-bold uppercase tracking-wider">Change</span>
            </button>
          )}
        </div>

        <div className="flex-1 w-full space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!isAnonymous && !isUploading) setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => {
              if (!isAnonymous && !isUploading) fileInputRef.current?.click();
            }}
            className={cn(
              "border border-dashed rounded-lg p-4 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5",
              isAnonymous
                ? "border-vg-line bg-vg-well/40 opacity-55 cursor-not-allowed"
                : isDragOver
                ? "border-vg-accent bg-vg-accent/10"
                : "border-vg-line-strong/40 bg-vg-well/60 hover:border-vg-line-strong hover:bg-vg-surface-alt/60"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              disabled={isAnonymous || isUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />

            <Upload className={cn("h-5 w-5", isDragOver ? "text-vg-accent" : "text-vg-ink-muted")} />

            <div>
              <span className="text-xs font-sans font-medium text-vg-ink block">
                {isUploading ? "Uploading..." : "Click to select or drag and drop an image"}
              </span>
              <span className="text-xs text-vg-ink-muted font-sans block mt-0.5">
                PNG, JPG, WEBP, or GIF up to 15 MB
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isAnonymous || isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="token-btn-surface py-2 px-4 font-display font-extrabold text-xs uppercase tracking-wider transition hover:brightness-105 flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5 text-vg-accent" />
                  <span>Select Image</span>
                </>
              )}
            </button>

            {hasCustomAvatar && !isAnonymous && (
              <button
                type="button"
                disabled={isRemoving || isUploading}
                onClick={handleRemove}
                className="py-2 px-3.5 bg-transparent hover:bg-vg-accent/15 border border-vg-line hover:border-vg-accent/40 text-vg-ink-muted hover:text-vg-accent font-display font-bold text-xs uppercase tracking-wider rounded-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                title="Reset to default agent icon"
              >
                {isRemoving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>RESET TO DEFAULT</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <ImageCropModal
        isOpen={showCropModal}
        onClose={() => {
          setShowCropModal(false);
          setSelectedRawFile(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }}
        imageFile={selectedRawFile}
        onApplyCrop={uploadCroppedFile}
      />
    </div>
  );
}
