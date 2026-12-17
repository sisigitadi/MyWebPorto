"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import {
  Plus,
  X,
  Search,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  AlertCircle,
  Sparkles,
  GripVertical,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUpload } from "@/components/admin/image-upload";
import { ContentAIToolbar } from "@/components/admin/content-ai-toolbar";
import { DUMMY_PROJECTS, ProjectData } from "@/lib/dummy-data";
import { ContentEditor } from "@/components/admin/content-editor";
import { isScheduled, localInputToUtcIso, utcIsoToLocalInput } from "@/lib/publish";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { toast } from "sonner";
import { isTranslationErrorPayload } from "@/lib/content-edit";
import { slugifySeo } from "@/lib/content-edit";
import {
  getProjects,
  saveProject,
  deleteProject,
  reorderProjects,
  translateFieldAction,
} from "@/lib/actions";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectData[]>(DUMMY_PROJECTS);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const isReorderActive = searchQuery.trim() === "";

  // Form State (Indonesian)
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formSummary, setFormSummary] = useState("");
  const [formDescription, setFormDescription] = useState("");

  // Form State (English)
  const [formTitleEn, setFormTitleEn] = useState("");
  const [formSummaryEn, setFormSummaryEn] = useState("");
  const [formDescriptionEn, setFormDescriptionEn] = useState("");

  // Form State (Common)
  const [formThumbnail, setFormThumbnail] = useState("");
  const [formTechStack, setFormTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState("");
  const [formDemoUrl, setFormDemoUrl] = useState("");
  const [formRepoUrl, setFormRepoUrl] = useState("");
  const [formFeatured, setFormFeatured] = useState(false);
  const [formPublished, setFormPublished] = useState(true);
  const [formPublishAt, setFormPublishAt] = useState("");

  const fetchProjects = async () => {
    try {
      const data = await getProjects({ includeScheduled: true });
      if (data) {
        setProjects(data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleReorder = (newItems: ProjectData[]) => {
    const reordered = newItems.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));
    setProjects(reordered);

    startTransition(async () => {
      try {
        const payload = reordered.map((item) => ({ id: item.id, order: item.order ?? 0 }));
        const res = await reorderProjects(payload);
        if (res.success) {
          toast.success(res.message || "Urutan proyek berhasil diperbarui!");
        } else {
          toast.error(res.error || "Gagal memperbarui urutan.");
          await fetchProjects();
        }
      } catch (err) {
        console.error("Reorder projects failed:", err);
        toast.error("Gagal menyimpan perubahan urutan.");
        await fetchProjects();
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
    const newItems = [...projects];
    const [movedItem] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, movedItem);
    setDraggedIndex(null);
    setDragOverIndex(null);
    handleReorder(newItems);
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    if (!isReorderActive) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const newItems = [...projects];
    const [movedItem] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, movedItem);
    handleReorder(newItems);
  };

  // Guard "belum disimpan": baseline direset saat sessionKey berubah — yaitu
  // saat dialog tambah/edit dibuka atau item lain dipilih. Mengetik di form
  // tidak mengubah sessionKey, jadi perubahan terdeteksi sebagai dirty.
  useUnsavedChanges(
    selectedProject?.id ?? (dialogOpen ? "new" : null),
    {
      formTitle,
      formSlug,
      formSummary,
      formDescription,
      formTitleEn,
      formSummaryEn,
      formDescriptionEn,
      formThumbnail,
      formTechStack,
      formDemoUrl,
      formRepoUrl,
      formFeatured,
      formPublished,
      formPublishAt,
    },
  );

  // Filter projects by search
  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.titleEn && p.titleEn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const openCreateDialog = () => {
    setIsEditing(false);
    setSelectedProject(null);
    setErrorMessage("");
    setFormTitle("");
    setFormSlug("");
    setFormSummary("");
    setFormDescription("");
    setFormTitleEn("");
    setFormSummaryEn("");
    setFormDescriptionEn("");
    setFormThumbnail("");
    setFormTechStack([]);
    setTechInput("");
    setFormDemoUrl("");
    setFormRepoUrl("");
    setFormFeatured(false);
    setFormPublished(true);
    setFormPublishAt("");
    setDialogOpen(true);
  };

  const openEditDialog = (project: ProjectData) => {
    setIsEditing(true);
    setSelectedProject(project);
    setErrorMessage("");
    setFormTitle(project.title);
    setFormSlug(project.slug);
    setFormSummary(project.summary);
    setFormDescription(project.description);
    setFormTitleEn(project.titleEn && !isTranslationErrorPayload(project.titleEn) ? project.titleEn : "");
    setFormSummaryEn(project.summaryEn && !isTranslationErrorPayload(project.summaryEn) ? project.summaryEn : "");
    setFormDescriptionEn(project.descriptionEn && !isTranslationErrorPayload(project.descriptionEn) ? project.descriptionEn : "");
    setFormThumbnail(project.thumbnailUrl);
    setFormTechStack(project.techStack);
    setTechInput("");
    setFormDemoUrl(project.demoUrl || "");
    setFormRepoUrl(project.repoUrl || "");
    setFormFeatured(project.featured);
    setFormPublished(project.published);
    setFormPublishAt(utcIsoToLocalInput(project.publishAt));
    setDialogOpen(true);
  };

  const openDeleteConfirmation = (project: ProjectData) => {
    setSelectedProject(project);
    setDeleteAlertOpen(true);
  };

  const handleAutoTranslateToEn = async () => {
    if (!formTitle && !formSummary && !formDescription) return;
    setIsTranslating(true);
    if (isTranslationErrorPayload(formTitleEn)) setFormTitleEn("");
    if (isTranslationErrorPayload(formSummaryEn)) setFormSummaryEn("");
    if (isTranslationErrorPayload(formDescriptionEn)) setFormDescriptionEn("");

    try {
      const jobs: Array<{ field: "title" | "summary" | "description"; text: string }> = [];
      if (formTitle) jobs.push({ field: "title", text: formTitle });
      if (formSummary) jobs.push({ field: "summary", text: formSummary });
      if (formDescription) jobs.push({ field: "description", text: formDescription });

      const results = await Promise.all(
        jobs.map(async (job) => ({
          field: job.field,
          res: await translateFieldAction(job.text, "id", "en"),
        }))
      );

      let anySuccess = false;
      let errMsg = "";
      for (const item of results) {
        if (item.res.success && item.res.text && !isTranslationErrorPayload(item.res.text)) {
          anySuccess = true;
          if (item.field === "title") setFormTitleEn(item.res.text);
          else if (item.field === "summary") setFormSummaryEn(item.res.text);
          else setFormDescriptionEn(item.res.text);
        } else if (item.res.error) {
          errMsg = item.res.error;
        }
      }

      if (anySuccess && !errMsg) {
        toast.success("Berhasil menerjemahkan ke bahasa Inggris!");
      } else if (anySuccess) {
        toast.warning("Sebagian field berhasil diterjemahkan", { description: errMsg });
      } else if (errMsg) {
        toast.error("Gagal menerjemahkan", { description: errMsg });
      }
    } catch (e: unknown) {
      console.error("Auto-translate error:", e);
      toast.error("Gagal menerjemahkan teks", {
        description: e instanceof Error ? e.message : "Terjadi kesalahan koneksi",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAddTech = () => {
    const value = techInput.trim();
    if (!value) return;
    setFormTechStack((prev) => (prev.includes(value) ? prev : [...prev, value]));
    setTechInput("");
  };

  const handleRemoveTech = (tech: string) => {
    setFormTechStack((prev) => prev.filter((t) => t !== tech));
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formThumbnail.trim()) {
      setErrorMessage("Gambar cover wajib diunggah dari perangkat Anda sebelum proyek disimpan.");
      return;
    }

    const techArray = formTechStack;

    startTransition(async () => {
      const finalDescription = formDescription.trim() || formSummary.trim();
      const finalDescriptionEn = formDescriptionEn.trim() || formSummaryEn.trim() || undefined;

      const cleanSlugSource = slugifySeo(formSlug || formTitle, 6);

      const payload = {
        id: isEditing && selectedProject ? selectedProject.id : undefined,
        title: formTitle,
        titleEn: formTitleEn || undefined,
        slug: cleanSlugSource || "proyek-baru",
        summary: formSummary.trim() || finalDescription.slice(0, 120),
        summaryEn: formSummaryEn.trim() || (finalDescriptionEn ? finalDescriptionEn.slice(0, 120) : undefined),
        description: finalDescription,
        descriptionEn: finalDescriptionEn,
        imageUrl: formThumbnail,
        demoUrl: formDemoUrl || undefined,
        repoUrl: formRepoUrl || undefined,
        techStacks: techArray,
        featured: formFeatured,
        published: formPublished,
        publishAt: localInputToUtcIso(formPublishAt) || undefined,
      };

      try {
        const res = await saveProject(payload);
        if (res.success) {
          setDialogOpen(false);
          toast.success(res.message || "Proyek berhasil disimpan!");
          await fetchProjects();
        } else {
          setErrorMessage(res.error || "Gagal menyimpan proyek.");
          toast.error(res.error || "Gagal menyimpan proyek.");
        }
      } catch (err) {
        console.error("[admin] saveProject gagal:", err);
        setErrorMessage("Gagal menghubungi server. Periksa koneksi, muat ulang halaman, lalu coba lagi.");
        toast.error("Gagal menghubungi server. Coba simpan lagi.");
      }
    });
  };

  const handleDeleteProject = () => {
    if (!selectedProject) return;

    startTransition(async () => {
      try {
        const res = await deleteProject(selectedProject.id);
        if (res.success) {
          setDeleteAlertOpen(false);
          setSelectedProject(null);
          toast.success(res.message || "Proyek berhasil dihapus!");
          await fetchProjects();
        } else {
          toast.error(res.error || "Gagal menghapus proyek.");
        }
      } catch (err) {
        console.error("[admin] deleteProject gagal:", err);
        toast.error("Gagal menghubungi server. Muat ulang halaman lalu coba lagi.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-tight flex items-center gap-2">
            Kelola Portofolio Proyek
          </h1>
          <p className="text-sm text-muted-foreground">
            Tambah, sunting, arsipkan, atau tampilkan proyek-proyek unggulan Anda ke publik (mendukung dwibahasa ID & EN).
          </p>
        </div>
        <Button onClick={openCreateDialog} size="sm" className="gap-2 text-xs h-9">
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Proyek Baru</span>
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>
        <div className="text-xs text-muted-foreground">
          Total: <span className="font-semibold text-foreground">{filteredProjects.length}</span> proyek
        </div>
      </div>

      {/* Mobile Cards View (<md) */}
      <div className="md:hidden space-y-2.5">
        {isLoading ? (
          <Card className="p-8 text-center text-xs text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
            Memuat data proyek...
          </Card>
        ) : filteredProjects.length === 0 ? (
          <Card className="p-8 text-center text-xs text-muted-foreground">
            Tidak ada proyek yang cocok dengan kata kunci pencarian.
          </Card>
        ) : (
          filteredProjects.map((project, index) => (
            <Card key={`mp-${project.id}`} className="p-3.5 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground line-clamp-2">{project.title}</p>
                  <p className="font-mono text-[11px] text-primary/80 truncate mt-0.5">/proyek/{project.slug}</p>
                </div>
                <Badge variant={project.published ? "secondary" : "outline"} className="text-[10px] shrink-0">
                  {project.published ? "Publik" : "Draf"}
                </Badge>
              </div>
              {project.techStack.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <Badge key={tech} variant="secondary" className="text-[10px] py-0 px-1.5 font-normal">
                      {tech}
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                {isReorderActive ? (
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={index === 0}
                      onClick={() => handleMove(index, "up")}
                      className="h-9 w-9"
                      aria-label="Pindahkan ke atas"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={index === projects.length - 1}
                      onClick={() => handleMove(index, "down")}
                      className="h-9 w-9"
                      aria-label="Pindahkan ke bawah"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <span className="text-[11px] text-muted-foreground font-mono">
                    #{project.order || index + 1}
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <Button asChild variant="outline" size="icon" className="h-9 w-9">
                    <Link href={`/proyek/${project.slug}`} target="_blank" aria-label="Lihat Pratinjau Publik">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => openEditDialog(project)}
                    className="h-9 w-9"
                    aria-label="Sunting Proyek"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => openDeleteConfirmation(project)}
                    className="h-9 w-9 text-rose-600 hover:text-rose-700"
                    aria-label="Hapus Proyek"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Projects Table (Desktop >=md) */}
      <Card className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="admin-table">
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-24 text-center text-xs font-semibold">Urutan</TableHead>
                <TableHead className="w-16 text-xs font-semibold">Cover</TableHead>
                <TableHead className="text-xs font-semibold">Judul & Ringkasan</TableHead>
                <TableHead className="text-xs font-semibold">Teknologi</TableHead>
                <TableHead className="text-xs font-semibold">Status</TableHead>
                <TableHead className="text-xs font-semibold">Unggulan</TableHead>
                <TableHead className="text-right text-xs font-semibold">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                    <span>Memuat data proyek...</span>
                  </TableCell>
                </TableRow>
              ) : filteredProjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-muted-foreground">
                    Tidak ada proyek yang cocok dengan kata kunci pencarian.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProjects.map((project, index) => {
                  const isDragging = draggedIndex === index;
                  const isOver = dragOverIndex === index;
                  return (
                    <TableRow
                      key={project.id}
                      draggable={isReorderActive}
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragEnd={handleDragEnd}
                      onDrop={(e) => handleDrop(e, index)}
                      className={`transition-colors ${isDragging ? "opacity-30 bg-muted/60" : "hover:bg-muted/20"
                        } ${isOver && !isDragging ? "border-t-2 border-primary bg-primary/5" : ""}`}
                    >
                      <TableCell className="py-2.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <span
                            className={`p-1 rounded ${isReorderActive
                                ? "cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground hover:bg-muted"
                                : "cursor-not-allowed text-muted-foreground/30"
                              }`}
                            title={
                              isReorderActive
                                ? "Tahan dan geser untuk memindahkan urutan"
                                : "Hapus pencarian untuk menggeser posisi"
                            }
                          >
                            <GripVertical className="h-4 w-4" />
                          </span>
                          <span className="font-mono text-xs text-muted-foreground font-semibold min-w-4 text-center">
                            {isReorderActive ? index + 1 : (project.order || "-")}
                          </span>
                          {isReorderActive && (
                            <div className="flex flex-col ml-0.5">
                              <button
                                type="button"
                                onClick={() => handleMove(index, "up")}
                                disabled={index === 0}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-20 p-0.5 transition-opacity"
                                title="Pindahkan ke atas"
                              >
                                <ChevronUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMove(index, "down")}
                                disabled={index === projects.length - 1}
                                className="text-muted-foreground hover:text-foreground disabled:opacity-20 p-0.5 transition-opacity"
                                title="Pindahkan ke bawah"
                              >
                                <ChevronDown className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-3">
                        <div className="relative h-10 w-16 rounded overflow-hidden bg-muted border border-border shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={project.thumbnailUrl}
                            alt={project.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="space-y-1 max-w-md">
                          <div className="font-semibold text-xs text-foreground flex items-center gap-2">
                            <span>{project.title}</span>
                            {project.titleEn && (
                              <Badge variant="outline" className="text-[9px] py-0 px-1 font-normal text-muted-foreground">
                                EN
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            {project.summary}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {project.techStack.slice(0, 3).map((tech) => (
                            <Badge
                              key={tech}
                              variant="secondary"
                              className="text-[10px] py-0 px-1.5 font-normal bg-background"
                            >
                              {tech}
                            </Badge>
                          ))}
                          {project.techStack.length > 3 && (
                            <span className="text-[10px] text-muted-foreground self-center">
                              +{project.techStack.length - 3}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="py-3 admin-cell-meta">
                        <Badge
                          variant={project.published ? "secondary" : "outline"}
                          className="text-[10px] py-0 px-2 font-normal"
                        >
                          {project.published ? "Publik" : "Draf"}
                        </Badge>
                        {isScheduled(project) && (
                          <Badge variant="outline" className="text-[10px] py-0 px-2 font-normal border-amber-500/50 text-amber-600 dark:text-amber-400">
                            Terjadwal
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="py-3">
                        {project.featured ? (
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                            ★ Ya
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>

                      <TableCell className="py-3 text-right admin-cell-actions">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            title="Lihat Pratinjau Publik"
                          >
                            <Link href={`/proyek/${project.slug}`} target="_blank">
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(project)}
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            title="Sunting Proyek"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteConfirmation(project)}
                            className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            title="Hapus Proyek"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Modal Dialog Form Tambah / Sunting Proyek */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              {isEditing ? "Sunting Data Proyek" : "Tambah Proyek Portofolio Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Isi formulir secara manual atau gunakan Bantuan AI untuk mengelaborasi brief/URL serta memeriksa kesiapan SEO+GEO.
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <div className="flex items-center gap-2 p-2.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs border border-rose-500/20">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSaveProject} className="space-y-4 pt-2">
            <ContentAIToolbar
              type="project"
              title={formTitle}
              slug={formSlug}
              summary={formSummary}
              body={formDescription}
              onApplyDraft={(d) => {
                if (d.title) setFormTitle(d.title);
                if (d.slug) setFormSlug(d.slug);
                if (d.summary) setFormSummary(d.summary);
                if (d.body) setFormDescription(d.body);
                if (d.items && d.items.length > 0) setFormTechStack(d.items);
              }}
              onApplyTitle={(v) => setFormTitle(v)}
              onApplySlug={(v) => setFormSlug(v)}
              onApplySummary={(v) => setFormSummary(v)}
            />
            {/* Tabs Dwibahasa ID & EN */}
            <Tabs defaultValue="id" className="w-full">
              <TabsList className="grid grid-cols-2 mb-3">
                <TabsTrigger value="id" className="text-xs">
                  Bahasa Indonesia (ID)
                </TabsTrigger>
                <TabsTrigger value="en" className="text-xs">
                  English (EN)
                </TabsTrigger>
              </TabsList>

              {/* Tab ID */}
              <TabsContent value="id" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-xs font-medium">
                      Judul Proyek (ID) *
                    </Label>
                    <Input
                      id="title"
                      required
                      placeholder="Contoh: Pojok Baca Digital"
                      value={formTitle}
                      onChange={(e) => {
                        setFormTitle(e.target.value);
                        if (!isEditing) {
                          setFormSlug(slugifySeo(e.target.value, 6));
                        }
                      }}
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug" className="text-xs font-medium">
                      URL Slug Proyek *
                    </Label>
                    <Input
                      id="slug"
                      required
                      placeholder="pojok-baca-digital"
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="summary" className="text-xs font-medium">
                    Ringkasan Singkat (ID) *
                  </Label>
                  <Input
                    id="summary"
                    required
                    placeholder="Deskripsi singkat yang tampil di daftar kartu proyek"
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <ContentEditor
                    id="description"
                    label="Deskripsi Lengkap Latar Belakang & Solusi (ID)"
                    rows={4}
                    placeholder="Jelaskan tantangan, arsitektur sistem, dan solusi yang diimplementasikan"
                    value={formDescription}
                    onChange={(v) => setFormDescription(v)}
                  />
                </div>
              </TabsContent>

              {/* Tab EN */}
              <TabsContent value="en" className="space-y-4">
                <div className="flex items-center justify-between bg-muted/40 p-2.5 rounded-md border border-border/60">
                  <div className="text-[11px] text-muted-foreground">
                    Terjemahan bahasa Inggris untuk pengunjung global.
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAutoTranslateToEn}
                    disabled={isTranslating}
                    className="h-7 text-xs gap-1.5 bg-background shadow-none"
                  >
                    {isTranslating ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3 text-primary" />
                    )}
                    <span>{isTranslating ? "Menerjemahkan..." : "Auto Translate (ID -> EN)"}</span>
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="titleEn" className="text-xs font-medium">
                    Judul Proyek (English)
                  </Label>
                  <Input
                    id="titleEn"
                    placeholder="e.g. Digital Reading Corner"
                    value={formTitleEn}
                    onChange={(e) => setFormTitleEn(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="summaryEn" className="text-xs font-medium">
                    Ringkasan Singkat (English)
                  </Label>
                  <Input
                    id="summaryEn"
                    placeholder="Brief summary shown on project cards"
                    value={formSummaryEn}
                    onChange={(e) => setFormSummaryEn(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <ContentEditor
                    id="descriptionEn"
                    label="Deskripsi Lengkap (English)"
                    rows={4}
                    placeholder="Detailed project background, technical architecture, and impact"
                    value={formDescriptionEn}
                    onChange={(v) => setFormDescriptionEn(v)}
                  />
                </div>

                <p className="text-[11px] text-muted-foreground italic">
                  * Catatan: Kolom di tab English ini dibiarkan apa adanya saat disimpan. Mode EN akan memakai teks Indonesia sebagai fallback. Tombol Terjemahkan mengirim teks ke layanan terjemahan pihak ketiga (Google Translate / MyMemory).
                </p>
              </TabsContent>
            </Tabs>

            {/* Parameter Umum */}
            <div className="space-y-2 pt-2 border-t border-border/60">
              <Label htmlFor="tech" className="text-xs font-medium">
                Teknologi yang Digunakan
              </Label>
              <div className="flex gap-2">
                <Input
                  id="tech"
                  placeholder="Tambah teknologi lalu Enter"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTech();
                    }
                  }}
                  className="text-xs"
                />
                <Button type="button" size="sm" variant="outline" onClick={handleAddTech} className="h-9 px-3">
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {formTechStack.map((tech) => (
                  <Badge key={tech} variant="secondary" className="text-xs pl-2.5 pr-1.5 py-1 gap-1.5">
                    <span>{tech}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(tech)}
                      className="h-3.5 w-3.5 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium block mb-2">Gambar Pratinjau / Cover</Label>
              <ImageUpload
                value={formThumbnail}
                onChange={(url) => setFormThumbnail(url)}
                label={formThumbnail ? "Ganti Cover" : "Unggah Cover"}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="demoUrl" className="text-xs font-medium">
                  Tautan Demo Live (Opsional)
                </Label>
                <Input
                  id="demoUrl"
                  placeholder="https://demo-app.com"
                  value={formDemoUrl}
                  onChange={(e) => setFormDemoUrl(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="repoUrl" className="text-xs font-medium">
                  Tautan Repositori GitHub (Opsional)
                </Label>
                <Input
                  id="repoUrl"
                  placeholder="https://github.com/sisigitadi/repo"
                  value={formRepoUrl}
                  onChange={(e) => setFormRepoUrl(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="rounded border-border"
                  />
                  <span>Tandai Sebagai Proyek Unggulan</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={formPublished}
                    onChange={(e) => setFormPublished(e.target.checked)}
                    className="rounded border-border"
                  />
                  <span>Terbitkan ke Publik</span>
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
                  <span>Jadwal tayang (opsional, kosong = langsung)</span>
                  <input
                    type="datetime-local"
                    value={formPublishAt}
                    onChange={(e) => setFormPublishAt(e.target.value)}
                    className="rounded border border-border bg-background px-2 py-1 text-xs"
                  />
                </label>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setDialogOpen(false)}
                  disabled={isPending}
                  className="text-xs h-8"
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isPending} size="sm" className="text-xs h-8 gap-1.5">
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isEditing ? "Simpan Perubahan" : "Buat Proyek"}</span>
                </Button>
              </DialogFooter>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Alert Dialog Konfirmasi Hapus Proyek */}
      <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-semibold">
              Hapus Proyek Portofolio?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Apakah Anda yakin ingin menghapus <strong>{selectedProject?.title}</strong>? Data yang dihapus tidak dapat dipulihkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs h-8" disabled={isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProject}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs h-8"
            >
              Ya, Hapus Proyek
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
