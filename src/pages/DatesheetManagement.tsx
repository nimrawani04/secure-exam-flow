import { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { DatesheetEditor } from '@/components/datesheet/DatesheetEditor';
import type { AnnotationStroke } from '@/components/datesheet/AnnotationCanvas';
import {
  Upload,
  FileText,
  Trash2,
  Loader2,
  ArrowLeft,
  Save,
  Calendar,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Datesheet {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  annotations: Record<number, AnnotationStroke[]>;
  uploaded_by: string;
  created_at: string;
}

export default function DatesheetManagement() {
  const { user } = useAuth();
  const [datesheets, setDatesheets] = useState<Datesheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDatesheet, setSelectedDatesheet] = useState<Datesheet | null>(null);
  const [editFileUrl, setEditFileUrl] = useState<string | null>(null);
  const [currentAnnotations, setCurrentAnnotations] = useState<Record<number, AnnotationStroke[]>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchDatesheets = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('datesheets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error:', error);
    } else {
      setDatesheets(
        (data || []).map((d) => ({
          ...d,
          annotations: (d.annotations as unknown as Record<number, AnnotationStroke[]>) || {},
        }))
      );
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchDatesheets();
  }, [fetchDatesheets]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Unsupported file type. Please upload PDF, Excel, Word, or image files.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 20MB.');
      return;
    }

    setIsUploading(true);
    try {
      const fileId = crypto.randomUUID();
      const ext = file.name.split('.').pop() || 'pdf';
      const filePath = `${user.id}/${fileId}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('datesheets')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        toast.error('Upload failed: ' + uploadError.message);
        return;
      }

      const { error: dbError } = await supabase.from('datesheets').insert({
        file_name: file.name,
        file_path: filePath,
        file_type: file.type,
        uploaded_by: user.id,
        annotations: {},
      });

      if (dbError) {
        await supabase.storage.from('datesheets').remove([filePath]);
        toast.error('Failed to save record');
        return;
      }

      toast.success('Datesheet uploaded successfully');
      fetchDatesheets();
    } finally {
      setIsUploading(false);
      // Reset file input
      e.target.value = '';
    }
  };

  const handleDelete = async (ds: Datesheet) => {
    await supabase.storage.from('datesheets').remove([ds.file_path]);
    await supabase.from('datesheets').delete().eq('id', ds.id);
    toast.success('Datesheet deleted');
    fetchDatesheets();
    if (selectedDatesheet?.id === ds.id) {
      setSelectedDatesheet(null);
      setEditFileUrl(null);
    }
  };

  const openEditor = async (ds: Datesheet) => {
    // Get signed URL for the file
    const { data } = await supabase.storage
      .from('datesheets')
      .createSignedUrl(ds.file_path, 3600);

    if (!data?.signedUrl) {
      toast.error('Failed to load file');
      return;
    }

    setSelectedDatesheet(ds);
    setEditFileUrl(data.signedUrl);
    setCurrentAnnotations(ds.annotations || {});
  };

  const saveAnnotations = async () => {
    if (!selectedDatesheet) return;
    setIsSaving(true);
    const { error } = await supabase
      .from('datesheets')
      .update({ annotations: JSON.parse(JSON.stringify(currentAnnotations)), updated_at: new Date().toISOString() })
      .eq('id', selectedDatesheet.id);

    if (error) {
      toast.error('Failed to save annotations');
    } else {
      toast.success('Annotations saved');
      setSelectedDatesheet({ ...selectedDatesheet, annotations: currentAnnotations });
      fetchDatesheets();
    }
    setIsSaving(false);
  };

  // Editor view
  if (selectedDatesheet && editFileUrl) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedDatesheet(null);
                  setEditFileUrl(null);
                }}
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <div>
                <h1 className="text-lg font-bold text-foreground">{selectedDatesheet.file_name}</h1>
                <p className="text-xs text-muted-foreground">
                  Uploaded {format(new Date(selectedDatesheet.created_at), 'd MMM yyyy, h:mm a')}
                </p>
              </div>
            </div>
            <Button onClick={saveAnnotations} disabled={isSaving} className="gap-1.5">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Annotations
            </Button>
          </div>

          <DatesheetEditor
            fileUrl={editFileUrl}
            fileType={selectedDatesheet.file_type}
            initialAnnotations={selectedDatesheet.annotations}
            onAnnotationsChange={setCurrentAnnotations}
          />
        </div>
      </DashboardLayout>
    );
  }

  // List view
  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="Examination Cell · Datesheets"
        title={
          <>
            Datesheet <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Management</em>
          </>
        }
        description="Upload, view, and annotate exam datesheets."
        actions={
          <div>
            <input
              type="file"
              id="datesheet-upload"
              className="hidden"
              accept=".pdf,.xlsx,.xls,.docx,.doc,.png,.jpg,.jpeg,.webp"
              onChange={handleUpload}
            />
            <Button asChild disabled={isUploading} className="h-9 rounded-lg bg-[#0d7a6b] hover:bg-[#0b6a5e] text-white border-0">
              <label htmlFor="datesheet-upload" className="cursor-pointer gap-1.5">
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload Datesheet
              </label>
            </Button>
          </div>
        }
      >
        <div>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
              Loading datesheets…
            </div>
          ) : datesheets.length === 0 ? (
            <div className="border-y border-[#e8e2da] dark:border-[#1c2d3d] py-16 text-center">
              <p className="text-[14px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                No datesheets uploaded
              </p>
              <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-1">
                Upload a PDF, Excel, or Word file to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-2.5 pr-4">File</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Uploaded</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                  {datesheets.map((ds) => {
                    const hasAnnotations = Object.values(ds.annotations || {}).some(
                      (strokes) => strokes && strokes.length > 0
                    );
                    const fileLabel = ds.file_type.includes('pdf')
                      ? 'PDF'
                      : ds.file_type.includes('sheet') || ds.file_type.includes('excel')
                        ? 'Excel'
                        : ds.file_type.includes('word') || ds.file_type.includes('document')
                          ? 'Word'
                          : 'Image';

                    return (
                      <tr
                        key={ds.id}
                        onClick={() => openEditor(ds)}
                        className="cursor-pointer transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60"
                      >
                        <td className="py-3.5 pr-4 font-medium text-[#18202e] dark:text-[#f1f5f9] max-w-[340px] truncate">
                          {ds.file_name}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
                          {fileLabel}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] whitespace-nowrap">
                          {format(new Date(ds.created_at), 'd MMM yyyy')}
                        </td>
                        <td className="py-3.5 px-4 text-[12px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf]">
                          {hasAnnotations ? 'Annotated' : 'Original'}
                        </td>
                        <td className="py-3.5 pl-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button
                                type="button"
                                className="text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:underline underline-offset-4"
                              >
                                Delete
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Datesheet</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete "{ds.file_name}" and all annotations. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground"
                                  onClick={() => handleDelete(ds)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
