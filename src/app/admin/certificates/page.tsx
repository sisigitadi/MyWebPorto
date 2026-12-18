"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  Award,
  ChevronDown,
  ChevronUp,
  Eye,
  GripVertical,
  Loader2,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUpload } from "@/components/admin/image-upload";
import { CertificateCategory, CertificateData } from "@/lib/dummy-data";
import { CERTIFICATE_CATEGORY_META } from "@/lib/certificates";
import { isTranslationErrorPayload, slugifySeo } from "@/lib/content-edit";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import {
  deleteCertificate,
  getCertificates,
  reorderCertificates,
  saveCertificate,
  translateFieldAction,
} from "@/lib/actions";

export default function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | CertificateCategory>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const isReorderActive = searchQuery.trim() === "" && categoryFilter === "all";

  // Form states (ID)
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formCategory, setFormCategory] = useState<CertificateCategory>("speaker");
  const [formRole, setFormRole] = useState("");
  const [formIssuer, setFormIssuer] = useState("");
  const [formEventName, setFormEventName] = useState("");
  const [formTopic, setFormTopic] = useState("");
  const [formDescription, setFormDescription] = useState("");

  // Form states (EN)
  const [formTitleEn, setFormTitleEn] = useState("");
  const [formRoleEn, setFormRoleEn] = useState("");
  const [formIssuerEn, setFormIssuerEn] = useState("");
  const [formEventNameEn, setFormEventNameEn] = useState("");
  const [formTopicEn, setFormTopicEn] = useState("");
  const [formDescriptionEn, setFormDescriptionEn] = useState("");

  // Form states (Common & Privacy)
  const [formIssuedDate, setFormIssuedDate] = useState("");
  const [formExpiryDate, setFormExpiryDate] = useState("");
  const [formCredentialId, setFormCredentialId] = useState("");
  const [formShowCredentialId, setFormShowCredentialId] = useState(false);
  const [formCredentialUrl, setFormCredentialUrl] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formFeatured, setFormFeatured] = useState(false);
  const [formPublished, setFormPublished] = useState(true);

  const fetchCertificates = async () => {
    setLoadError("");
    try {
      const data = await getCertificates({ includeUnpublished: true });
      setCertificates(data || []);
    } catch {
      setLoadError("Gagal memuat daftar sertifikat.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getCertificates({ includeUnpublished: true })
      .then((data) => {
        if (active) {
          setCertificates(data || []);
          setLoadError("");
        }
      })
      .catch(() => {
        if (active) setLoadError("Gagal memuat daftar sertifikat.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useUnsavedChanges(
    selectedCert?.id ?? (dialogOpen ? "new" : null),
    {
      formTitle,
      formSlug,
      formCategory,
      formRole,
      formIssuer,
      formEventName,
      formTopic,
      formDescription,
      formTitleEn,
      formRoleEn,
      formIssuerEn,
      formEventNameEn,
      formTopicEn,
      formDescriptionEn,
      formIssuedDate,
      formExpiryDate,
      formCredentialId,
      formShowCredentialId,
      formCredentialUrl,
      formImageUrl,
      formFeatured,
      formPublished,
    }
  );

  const handleReorder = (newItems: CertificateData[]) => {
    const reordered = newItems.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));
    setCertificates(reordered);

    startTransition(async () => {
      try {
        const payload = reordered.map((item) => ({ id: item.id, order: item.order ?? 0 }));
        const res = await reorderCertificates(payload);
        if (res.success) {
          toast.success(res.message || "Urutan sertifikat berhasil diperbarui!");
        } else {
          toast.error(res.error || "Gagal memperbarui urutan.");
          await fetchCertificates();
        }
      } catch {
        toast.error("Gagal menyimpan perubahan urutan.");
        await fetchCertificates();
      }
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (!isReorderActive) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${index}`);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    if (!isReorderActive) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    if (!isReorderActive) return;
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const newItems = [...certificates];
    const [moved] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, moved);
    setDraggedIndex(null);
    setDragOverIndex(null);
    handleReorder(newItems);
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    if (!isReorderActive) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= certificates.length) return;
    const newItems = [...certificates];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    handleReorder(newItems);
  };

  const openCreateDialog = () => {
    setIsEditing(false);
    setSelectedCert(null);
    setErrorMessage("");
    setFormTitle("");
    setFormSlug("");
    setFormCategory("speaker");
    setFormRole("");
    setFormIssuer("");
    setFormEventName("");
    setFormTopic("");
    setFormDescription("");
    setFormTitleEn("");
    setFormRoleEn("");
    setFormIssuerEn("");
    setFormEventNameEn("");
    setFormTopicEn("");
    setFormDescriptionEn("");
    setFormIssuedDate(new Date().toISOString().slice(0, 7));
    setFormExpiryDate("");
    setFormCredentialId("");
    setFormShowCredentialId(false);
    setFormCredentialUrl("");
    setFormImageUrl("");
    setFormFeatured(false);
    setFormPublished(true);
    setDialogOpen(true);
  };

  const openEditDialog = (cert: CertificateData) => {
    setIsEditing(true);
    setSelectedCert(cert);
    setErrorMessage("");
    setFormTitle(cert.title);
    setFormSlug(cert.slug);
    setFormCategory(cert.category);
    setFormRole(cert.role || "");
    setFormIssuer(cert.issuer);
    setFormEventName(cert.eventName || "");
    setFormTopic(cert.topic || "");
    setFormDescription(cert.description || "");
    setFormTitleEn(cert.titleEn && !isTranslationErrorPayload(cert.titleEn) ? cert.titleEn : "");
    setFormRoleEn(cert.roleEn && !isTranslationErrorPayload(cert.roleEn) ? cert.roleEn : "");
    setFormIssuerEn(cert.issuerEn && !isTranslationErrorPayload(cert.issuerEn) ? cert.issuerEn : "");
    setFormEventNameEn(cert.eventNameEn && !isTranslationErrorPayload(cert.eventNameEn) ? cert.eventNameEn : "");
    setFormTopicEn(cert.topicEn && !isTranslationErrorPayload(cert.topicEn) ? cert.topicEn : "");
    setFormDescriptionEn(cert.descriptionEn && !isTranslationErrorPayload(cert.descriptionEn) ? cert.descriptionEn : "");
    setFormIssuedDate(cert.issuedDate);
    setFormExpiryDate(cert.expiryDate || "");
    setFormCredentialId(cert.credentialId || "");
    setFormShowCredentialId(Boolean(cert.showCredentialId));
    setFormCredentialUrl(cert.credentialUrl || "");
    setFormImageUrl(cert.imageUrl || "");
    setFormFeatured(Boolean(cert.featured));
    setFormPublished(cert.published ?? true);
    setDialogOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (!isEditing) {
      setFormSlug(slugifySeo(val));
    }
  };

  const handleAutoTranslate = async () => {
    const jobs: Array<{ text: string; setter: (v: string) => void }> = [
      { text: formTitle, setter: setFormTitleEn },
      { text: formIssuer, setter: setFormIssuerEn },
      { text: formRole, setter: setFormRoleEn },
      { text: formEventName, setter: setFormEventNameEn },
      { text: formTopic, setter: setFormTopicEn },
      { text: formDescription, setter: setFormDescriptionEn },
    ].filter((j) => j.text.trim().length > 0);

    if (jobs.length === 0) {
      toast.error("Isi minimal judul atau field Bahasa Indonesia terlebih dahulu.");
      return;
    }

    setIsTranslating(true);
    try {
      const results = await Promise.all(
        jobs.map(async (job) => ({
          setter: job.setter,
          res: await translateFieldAction(job.text, "id", "en"),
        }))
      );

      let okCount = 0;
      let lastError = "";
      for (const item of results) {
        if (item.res.success && item.res.text) {
          item.setter(item.res.text);
          okCount += 1;
        } else if (item.res.error) {
          lastError = item.res.error;
        }
      }

      if (okCount === jobs.length) {
        toast.success("Seluruh field berhasil diterjemahkan ke Bahasa Inggris!");
      } else if (okCount > 0) {
        toast.warning("Sebagian field berhasil diterjemahkan", {
          description: lastError || "Periksa hasil terjemahan pada kolom EN.",
        });
      } else {
        toast.error("Gagal menerjemahkan teks.", {
          description: lastError || "Periksa koneksi atau konfigurasi layanan terjemahan.",
        });
      }
    } catch {
      toast.error("Gagal menerjemahkan teks.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    startTransition(async () => {
      const payload = {
        id: isEditing && selectedCert ? selectedCert.id : undefined,
        title: formTitle,
        titleEn: formTitleEn,
        slug: formSlug || slugifySeo(formTitle),
        category: formCategory,
        role: formRole,
        roleEn: formRoleEn,
        issuer: formIssuer,
        issuerEn: formIssuerEn,
        eventName: formEventName,
        eventNameEn: formEventNameEn,
        topic: formTopic,
        topicEn: formTopicEn,
        issuedDate: formIssuedDate,
        expiryDate: formExpiryDate,
        credentialId: formCredentialId,
        showCredentialId: formShowCredentialId,
        credentialUrl: formCredentialUrl,
        imageUrl: formImageUrl,
        description: formDescription,
        descriptionEn: formDescriptionEn,
        featured: formFeatured,
        published: formPublished,
        order: isEditing && selectedCert ? selectedCert.order : certificates.length + 1,
      };

      const res = await saveCertificate(payload);
      if (res.success) {
        toast.success(res.message || "Sertifikat berhasil disimpan!");
        setDialogOpen(false);
        await fetchCertificates();
      } else {
        setErrorMessage(res.error || "Gagal menyimpan sertifikat.");
      }
    });
  };

  const handleDelete = () => {
    if (!selectedCert) return;
    startTransition(async () => {
      const res = await deleteCertificate(selectedCert.id);
      if (res.success) {
        toast.success(res.message || "Sertifikat berhasil dihapus!");
        setDeleteAlertOpen(false);
        setSelectedCert(null);
        await fetchCertificates();
      } else {
        toast.error(res.error || "Gagal menghapus sertifikat.");
      }
    });
  };

  const filteredCertificates = certificates.filter((c) => {
    const matchesCat = categoryFilter === "all" || c.category === categoryFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.issuer.toLowerCase().includes(q) ||
      (c.topic && c.topic.toLowerCase().includes(q)) ||
      (c.titleEn && c.titleEn.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--vt-edge-lo-2)] pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-tight flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            <span>Kelola Sertifikat &amp; Kredensial</span>
          </h1>
          <p className="text-xs text-[var(--vt-ink-mute)] mt-1">
            Atur sertifikat narasumber, sertifikasi kompetensi resmi (BNSP/Vendor), penghargaan, dan kontrol privasi ID kredensial.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" asChild className="h-9 text-xs gap-1.5">
            <Link href="/sertifikat" target="_blank">
              <Eye className="h-3.5 w-3.5" />
              <span>Lihat Publik</span>
            </Link>
          </Button>
          <Button onClick={openCreateDialog} size="sm" className="h-9 text-xs gap-1.5 cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Sertifikat</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-[var(--vt-card)] border-[var(--vt-edge-lo-2)]">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari judul, penerbit, atau topik materi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
          <select
            aria-label="Filter kategori sertifikat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "all" | CertificateCategory)}
            className="h-9 px-3 rounded-md border border-input bg-background text-xs font-medium"
          >
            <option value="all">Semua Kategori ({certificates.length})</option>
            <option value="speaker">Narasumber &amp; Pembicara</option>
            <option value="competency">Kompetensi &amp; Lisensi</option>
            <option value="award">Penghargaan &amp; Juri</option>
            <option value="training">Pelatihan &amp; Kursus</option>
          </select>
        </div>
      </Card>

      {/* Data Table with Loading, Error, and Empty States */}
      <Card className="bg-[var(--vt-card)] border-[var(--vt-edge-lo-2)] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Memuat data sertifikat...</span>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-xs text-rose-500">
            <AlertCircle className="h-6 w-6" />
            <p>{loadError}</p>
            <Button variant="outline" size="sm" onClick={fetchCertificates}>
              Coba Lagi
            </Button>
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-3">
            <Award className="h-10 w-10 text-muted-foreground mx-auto" />
            <p className="text-sm font-semibold text-[var(--vt-ink)]">
              {certificates.length === 0
                ? "Belum ada sertifikat tersimpan."
                : "Tidak ada sertifikat yang cocok dengan filter pencarian."}
            </p>
            {certificates.length === 0 && (
              <Button size="sm" onClick={openCreateDialog} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Sertifikat Pertama</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Urutan</TableHead>
                  <TableHead>Sertifikat &amp; Penerbit</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Privasi ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCertificates.map((cert, index) => {
                  const catMeta = CERTIFICATE_CATEGORY_META[cert.category];
                  return (
                    <TableRow
                      key={cert.id}
                      draggable={isReorderActive}
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragEnd={handleDragEnd}
                      onDrop={(e) => handleDrop(e, index)}
                      className={dragOverIndex === index ? "bg-primary/10" : ""}
                    >
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <GripVertical
                            className={`h-4 w-4 text-muted-foreground ${
                              isReorderActive ? "cursor-grab" : "opacity-30"
                            }`}
                          />
                          <div className="flex flex-col">
                            <button
                              type="button"
                              disabled={!isReorderActive || index === 0 || isPending}
                              onClick={() => handleMove(index, "up")}
                              className="p-0.5 hover:text-primary disabled:opacity-30 cursor-pointer"
                              aria-label={`Naikkan ${cert.title}`}
                            >
                              <ChevronUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={!isReorderActive || index === filteredCertificates.length - 1 || isPending}
                              onClick={() => handleMove(index, "down")}
                              className="p-0.5 hover:text-primary disabled:opacity-30 cursor-pointer"
                              aria-label={`Turunkan ${cert.title}`}
                            >
                              <ChevronDown className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {cert.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={cert.imageUrl}
                              alt={cert.title}
                              className="h-10 w-14 object-cover rounded-xs border border-border shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-14 rounded-xs border border-border bg-muted flex items-center justify-center shrink-0">
                              <Award className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-[var(--vt-ink)] truncate max-w-[260px]">
                              {cert.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate max-w-[260px]">
                              {cert.issuer}
                              {cert.role ? ` - ${cert.role}` : ""}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {catMeta.labelId}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-mono">{cert.issuedDate}</TableCell>
                      <TableCell>
                        {cert.credentialId ? (
                          cert.showCredentialId ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              <LockOpen className="h-3 w-3" />
                              <span>ID Publik</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                              <Lock className="h-3 w-3" />
                              <span>Tersembunyi</span>
                            </span>
                          )
                        ) : (
                          <span className="text-[11px] text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant={cert.published ? "default" : "secondary"} className="text-[10px]">
                            {cert.published ? "Terbit" : "Draft"}
                          </Badge>
                          {cert.featured && (
                            <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-600 dark:text-amber-400">
                              Sorotan
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {cert.credentialUrl && (
                            <Button variant="ghost" size="sm" asChild className="h-8 w-8 p-0">
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Buka tautan verifikasi ${cert.title}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(cert)}
                            className="h-8 w-8 p-0 cursor-pointer"
                            aria-label={`Edit ${cert.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCert(cert);
                              setDeleteAlertOpen(true);
                            }}
                            className="h-8 w-8 p-0 text-rose-500 hover:text-rose-600 cursor-pointer"
                            aria-label={`Hapus ${cert.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Sertifikat" : "Tambah Sertifikat Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Lengkapi informasi sertifikat narasumber atau kompetensi untuk ditampilkan di portofolio.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Category & Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Kategori *</Label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CertificateCategory)}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs"
                >
                  <option value="speaker">Narasumber &amp; Pembicara</option>
                  <option value="competency">Kompetensi &amp; Lisensi</option>
                  <option value="award">Penghargaan &amp; Juri</option>
                  <option value="training">Pelatihan &amp; Kursus</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Tanggal / Tahun Terbit *</Label>
                <Input
                  value={formIssuedDate}
                  onChange={(e) => setFormIssuedDate(e.target.value)}
                  placeholder="Contoh: 2025-10"
                  required
                  className="h-9 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Masa Berlaku (Opsional)</Label>
                <Input
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                  placeholder="Kosong = Seumur hidup"
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <Tabs defaultValue="id" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="id" className="text-xs">Bahasa Indonesia (Utama)</TabsTrigger>
                <TabsTrigger value="en" className="text-xs">English (Opsional)</TabsTrigger>
              </TabsList>

              <TabsContent value="id" className="space-y-3 pt-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Judul Sertifikat *</Label>
                    <Input
                      value={formTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder={
                        formCategory === "speaker"
                          ? "Contoh: Narasumber Workshop Keamanan Web"
                          : "Contoh: Junior Cybersecurity Analyst (BNSP)"
                      }
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Slug URL *</Label>
                    <Input
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value)}
                      placeholder="narasumber-workshop-keamanan-web"
                      required
                      className="h-9 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Penerbit / Penyelenggara *</Label>
                    <Input
                      value={formIssuer}
                      onChange={(e) => setFormIssuer(e.target.value)}
                      placeholder="Contoh: BNSP / Kominfo / Universitas"
                      required
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">
                      {formCategory === "speaker" ? "Peran Pembicara" : "Peran / Level (Opsional)"}
                    </Label>
                    <Input
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                      placeholder={
                        formCategory === "speaker"
                          ? "Contoh: Narasumber Utama / Panelis"
                          : "Contoh: Kompeten / Juri / Finalis"
                      }
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Nama Acara / Program (Opsional)</Label>
                    <Input
                      value={formEventName}
                      onChange={(e) => setFormEventName(e.target.value)}
                      placeholder="Contoh: Seminar Nasional Teknologi 2025"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Topik Materi / Unit Kompetensi (Opsional)</Label>
                    <Input
                      value={formTopic}
                      onChange={(e) => setFormTopic(e.target.value)}
                      placeholder="Contoh: Hardening Next.js & Mitigasi OWASP"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Ringkasan / Konteks Tambahan (Opsional)</Label>
                  <Textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Jelaskan materi yang dibawakan, kompetensi yang diuji, atau dampak kegiatannya..."
                    className="text-xs"
                  />
                </div>
              </TabsContent>

              <TabsContent value="en" className="space-y-3 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 p-2.5 rounded-md border border-border/60">
                  <div className="text-[11px] text-muted-foreground">
                    Terjemahan bahasa Inggris untuk pengunjung global.
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAutoTranslate}
                    disabled={isTranslating}
                    className="h-10 sm:h-7 text-xs gap-1.5 bg-background shadow-none cursor-pointer"
                  >
                    {isTranslating ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3 text-primary" />
                    )}
                    <span>{isTranslating ? "Menerjemahkan..." : "Auto Translate (ID -> EN)"}</span>
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Certificate Title (EN)</Label>
                    <Input
                      value={formTitleEn}
                      onChange={(e) => setFormTitleEn(e.target.value)}
                      placeholder="e.g. Web Security Workshop Speaker"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Issuer / Organizer (EN)</Label>
                    <Input
                      value={formIssuerEn}
                      onChange={(e) => setFormIssuerEn(e.target.value)}
                      placeholder="e.g. National Cyber Agency"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Role (EN)</Label>
                    <Input
                      value={formRoleEn}
                      onChange={(e) => setFormRoleEn(e.target.value)}
                      placeholder="e.g. Keynote Speaker / Judge"
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Event Name (EN)</Label>
                    <Input
                      value={formEventNameEn}
                      onChange={(e) => setFormEventNameEn(e.target.value)}
                      placeholder="e.g. National Tech Conference 2025"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Topic / Scope (EN)</Label>
                  <Input
                    value={formTopicEn}
                    onChange={(e) => setFormTopicEn(e.target.value)}
                    placeholder="e.g. Hardening Next.js & OWASP Mitigation"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Summary / Context (EN)</Label>
                  <Textarea
                    rows={3}
                    value={formDescriptionEn}
                    onChange={(e) => setFormDescriptionEn(e.target.value)}
                    placeholder="Describe the session scope, competency standard, or impact..."
                    className="text-xs"
                  />
                </div>

                <p className="text-[11px] text-muted-foreground italic">
                  * Catatan: Kolom di tab English ini dibiarkan apa adanya saat disimpan. Mode EN akan memakai teks Indonesia sebagai fallback bila kosong. Tombol Auto Translate mengirim teks ke layanan terjemahan (Google Translate / MyMemory).
                </p>
              </TabsContent>
            </Tabs>

            {/* Verification, Privacy & Media Upload */}
            <div className="p-3.5 rounded-md border border-border bg-muted/20 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Nomor / ID Kredensial (Opsional)</Label>
                  <Input
                    value={formCredentialId}
                    onChange={(e) => setFormCredentialId(e.target.value)}
                    placeholder="Contoh: CERT-2025-001"
                    className="h-9 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tautan Verifikasi / PDF Eksternal (Opsional)</Label>
                  <Input
                    value={formCredentialUrl}
                    onChange={(e) => setFormCredentialUrl(e.target.value)}
                    placeholder="https://www.credly.com/... atau link Google Drive"
                    className="h-9 text-xs font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formShowCredentialId}
                  onChange={(e) => setFormShowCredentialId(e.target.checked)}
                  className="rounded border-input"
                />
                <span>
                  Tampilkan ID Kredensial di halaman publik (nonaktifkan jika nomor bersifat sensitif)
                </span>
              </label>

              <div className="space-y-1.5">
                <Label className="text-xs">Foto / Scan Piagam Sertifikat (Auto-WebP)</Label>
                <ImageUpload
                  value={formImageUrl}
                  onChange={setFormImageUrl}
                  label="Unggah Gambar Sertifikat"
                />
              </div>
            </div>

            {/* Publish & Featured Switches */}
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="rounded border-input"
                />
                <span>Jadikan Sorotan Utama (Featured)</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formPublished}
                  onChange={(e) => setFormPublished(e.target.checked)}
                  className="rounded border-input"
                />
                <span>Terbitkan ke Publik (Published)</span>
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isPending} className="gap-1.5">
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{isEditing ? "Simpan Perubahan" : "Simpan Sertifikat"}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus sertifikat ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Sertifikat &ldquo;{selectedCert?.title}&rdquo; akan dihapus permanen dari database dan tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
