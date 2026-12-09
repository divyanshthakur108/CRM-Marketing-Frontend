import { GuideButton } from '../tours/GuideButton';
import { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  useMedia,
  useUploadMedia,
  usePatchMedia,
  useDeleteMedia,
  BackendMediaAsset,
  MediaAspectRatio,
  MediaApprovalStatus,
} from '../hooks/useMedia';
import { useProjects } from '../hooks/useProjects';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
} from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { formatFileSize, formatDisplayDate } from '../lib/formatters';
import {
  UploadCloud,
  Image as ImageIcon,
  AlertCircle,
  Tag,
  RefreshCw,
  Trash2,
  Download,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  FileText,
  Search,
  Copy,
  Check,
  Building2,
  Video,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { clickable } from '../lib/a11y';

export function MediaLibraryPage() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter States
  const initialProject = searchParams.get('projectId') || 'ALL';
  const [projectFilter, setProjectFilter] = useState(initialProject);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [ratioFilter, setRatioFilter] = useState('ALL');
  const [approvalFilter, setApprovalFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // React Query Hooks
  const {
    data: assets = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMedia({
    projectId: projectFilter,
    category: categoryFilter,
    aspectRatio: ratioFilter,
    approvalStatus: approvalFilter,
  });

  const { data: projects = [] } = useProjects();
  const uploadMutation = useUploadMedia();
  const patchMutation = usePatchMedia();
  const deleteMutation = useDeleteMedia();

  // Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProject, setUploadProject] = useState('');
  const [uploadRoom, setUploadRoom] = useState('Façade');
  const [uploadRatio, setUploadRatio] = useState<MediaAspectRatio>('16:9');
  const [rightsConsent, setRightsConsent] = useState(false);

  // Full Screen Preview Modal State
  const [viewingAsset, setViewingAsset] = useState<BackendMediaAsset | null>(null);

  // Tag Asset Modal State
  const [editingAsset, setEditingAsset] = useState<BackendMediaAsset | null>(null);
  const [tagRoom, setTagRoom] = useState('Living Room');
  const [tagStatus, setTagStatus] = useState<MediaApprovalStatus>('APPROVED');

  // Delete Confirmation Modal State
  const [assetToDelete, setAssetToDelete] = useState<{ id: string; fileName: string } | null>(null);

  // Generate object preview URL for selected file
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  // Project ID to Name lookup map
  const projectMap = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) => {
      if (p.id) map.set(p.id, p.name);
      if (p._id) map.set(p._id, p.name);
    });
    return map;
  }, [projects]);

  // Filtered Assets with Client-Side Search
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchProject = projectFilter === 'ALL' || asset.projectId === projectFilter;
      const matchCategory = categoryFilter === 'ALL' || asset.category === categoryFilter;
      const matchRatio = ratioFilter === 'ALL' || asset.aspectRatio === ratioFilter;
      const matchApproval = approvalFilter === 'ALL' || asset.approvalStatus === approvalFilter;

      let matchSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fname = (asset.fileName || '').toLowerCase();
        const room = (asset.roomCategory || '').toLowerCase();
        const proj = (projectMap.get(asset.projectId || '') || '').toLowerCase();
        matchSearch = fname.includes(q) || room.includes(q) || proj.includes(q);
      }

      return matchProject && matchCategory && matchRatio && matchApproval && matchSearch;
    });
  }, [assets, projectFilter, categoryFilter, ratioFilter, approvalFilter, searchQuery, projectMap]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = assets.length;
    const approved = assets.filter((a) => a.approvalStatus === 'APPROVED' || a.isApproved).length;
    const videos = assets.filter((a) => a.type === 'VIDEO' || a.mimetype?.includes('video')).length;
    const projectIds = new Set(assets.map((a) => a.projectId).filter(Boolean));
    return {
      total,
      approved,
      videos,
      projectsCount: projectIds.size,
    };
  }, [assets]);

  const hasActiveFilters =
    projectFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    ratioFilter !== 'ALL' ||
    approvalFilter !== 'ALL' ||
    searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setProjectFilter('ALL');
    setCategoryFilter('ALL');
    setRatioFilter('ALL');
    setApprovalFilter('ALL');
    setSearchQuery('');
  };

  const processSelectedFile = (file: File) => {
    const validMimes = new Set([
      'image/jpeg',
      'image/jpg',
      'image/pjpeg',
      'image/png',
      'image/x-png',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'image/avif',
      'image/bmp',
      'image/tiff',
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'application/pdf',
    ]);
    const validExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif', 'bmp', 'tiff', 'mp4', 'webm', 'mov', 'pdf'];

    const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
    const isMimeOk =
      validMimes.has(file.type.toLowerCase()) ||
      file.type.startsWith('image/') ||
      file.type.startsWith('video/') ||
      file.type === 'application/pdf';
    const isExtOk = validExts.includes(fileExt);

    if (!isMimeOk && !isExtOk) {
      toast({
        title: 'Unsupported File Format',
        message: `File "${file.name}" has an unsupported format. Supported formats: JPEG, PNG, WebP, GIF, SVG, AVIF, MP4, WebM, PDF.`,
        type: 'error',
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        message: `Selected file is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed is 50MB.`,
        type: 'error',
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleClearSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      toast({
        title: 'Validation Error',
        message: 'Please select an image, video, or PDF file to upload.',
        type: 'error',
      });
      return;
    }
    if (!rightsConsent) {
      toast({
        title: 'Consent Required',
        message: 'You must confirm commercial marketing authorization for this property visual asset.',
        type: 'error',
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (uploadProject && uploadProject !== 'ALL') {
      formData.append('projectId', uploadProject);
    }
    formData.append('roomType', uploadRoom);
    formData.append('aspectRatio', uploadRatio);
    formData.append('approvalStatus', 'APPROVED');

    try {
      await uploadMutation.mutateAsync(formData);
      toast({
        title: 'Asset Ingested',
        message: `${selectedFile.name} successfully stored and verified.`,
        type: 'success',
      });
      setIsUploadOpen(false);
      handleClearSelectedFile();
      setRightsConsent(false);
    } catch (err: unknown) {
      let errorMessage = 'Could not upload media asset';
      if (axios.isAxiosError(err)) {
        errorMessage =
          err.response?.data?.error?.message ||
          err.response?.data?.message ||
          err.message ||
          errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      toast({
        title: 'Upload Failed',
        message: errorMessage,
        type: 'error',
      });
    }
  };

  const handleOpenTagModal = (asset: BackendMediaAsset) => {
    setEditingAsset(asset);
    setTagRoom(asset.roomCategory || 'Living Room');
    setTagStatus(asset.approvalStatus || 'APPROVED');
  };

  const handleSaveTags = async () => {
    if (!editingAsset) return;

    try {
      await patchMutation.mutateAsync({
        id: editingAsset.id!,
        data: {
          roomType: tagRoom,
          approvalStatus: tagStatus,
          isApproved: tagStatus === 'APPROVED',
        },
      });

      toast({
        title: 'Metadata Updated',
        message: `Tags saved for ${editingAsset.fileName}`,
        type: 'success',
      });
      setEditingAsset(null);
    } catch (err: unknown) {
      toast({
        title: 'Update Failed',
        message: err instanceof Error ? err.message : 'Could not update metadata',
        type: 'error',
      });
    }
  };

  const handleRequestDelete = (assetId?: string, filename?: string) => {
    if (!assetId) return;
    setAssetToDelete({ id: assetId, fileName: filename || 'this asset' });
  };

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;
    try {
      await deleteMutation.mutateAsync(assetToDelete.id);
      toast({
        title: 'Asset Deleted',
        message: `"${assetToDelete.fileName}" permanently removed from vault.`,
        type: 'info',
      });
      setAssetToDelete(null);
    } catch (err: unknown) {
      toast({
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Could not delete asset',
        type: 'error',
      });
    }
  };

  const toggleApproval = async (asset: BackendMediaAsset) => {
    const nextStatus = asset.approvalStatus === 'APPROVED' ? 'REJECTED' : 'APPROVED';
    try {
      await patchMutation.mutateAsync({
        id: asset.id!,
        data: {
          approvalStatus: nextStatus,
          isApproved: nextStatus === 'APPROVED',
        },
      });
      toast({
        title: 'Approval Status Changed',
        message: `${asset.fileName} is now ${nextStatus}`,
        type: 'success',
      });
    } catch (err: unknown) {
      toast({
        title: 'Status Update Failed',
        message: err instanceof Error ? err.message : 'Could not toggle approval status',
        type: 'error',
      });
    }
  };

  const handleCopyUrl = (url?: string, assetId?: string) => {
    if (!url) return;
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(assetId || null);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: 'URL Copied',
      message: 'Asset link copied to clipboard.',
      type: 'info',
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
            <Link to="/dashboard" className="hover:text-feedback-success transition-colors">
              Dashboard
            </Link>
            <span className="text-ink-subtle">/</span>
            <span>Library</span>
            <span className="text-ink-subtle">/</span>
            <span className="font-semibold text-ink">Media Assets</span>
          </nav>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Media Library
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-feedback-success-soft text-feedback-success border border-feedback-success">
              {filteredAssets.length} Assets
            </span>
            <GuideButton tourId="media-library" />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Centralized digital asset management: Rights-consented photography, floor plans, and catalog renders across real estate projects.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted shadow-xs transition-all active:scale-[0.98] cursor-pointer"
            title="Refresh assets from server"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-feedback-success ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary-hover shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Media</span>
          </button>
        </div>
      </div>

      {/* 2. Overview Strip Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-app-border p-4 shadow-[0_1px_2px_rgba(23,23,23,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Total Assets
            </span>
            <div className="h-8 w-8 rounded-xl bg-app-surface-muted text-ink flex items-center justify-center">
              <Layers className="w-4 h-4 text-feedback-success" />
            </div>
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums mt-1">
            {metrics.total}
          </div>
          <span className="text-[11px] text-ink-muted">In tenant vault</span>
        </div>

        <div className="rounded-2xl bg-white border border-app-border p-4 shadow-[0_1px_2px_rgba(23,23,23,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Approved for Ads
            </span>
            <div className="h-8 w-8 rounded-xl bg-feedback-success-soft text-feedback-success flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-feedback-success tabular-nums mt-1">
            {metrics.approved}
          </div>
          <span className="text-[11px] text-ink-muted">Rights verified</span>
        </div>

        <div className="rounded-2xl bg-white border border-app-border p-4 shadow-[0_1px_2px_rgba(23,23,23,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Video &amp; Motion
            </span>
            <div className="h-8 w-8 rounded-xl bg-app-surface-muted text-ink flex items-center justify-center">
              <Video className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums mt-1">
            {metrics.videos}
          </div>
          <span className="text-[11px] text-ink-muted">Reels &amp; clips</span>
        </div>

        <div className="rounded-2xl bg-white border border-app-border p-4 shadow-[0_1px_2px_rgba(23,23,23,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Projects Active
            </span>
            <div className="h-8 w-8 rounded-xl bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums mt-1">
            {metrics.projectsCount}
          </div>
          <span className="text-[11px] text-ink-muted">Catalogs covered</span>
        </div>
      </div>

      {/* 3. Error Banner */}
      {isError && (
        <div className="rounded-2xl border border-app-border bg-feedback-danger-soft/80 p-4 shadow-xs flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-feedback-danger-soft text-feedback-danger flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <p className="font-bold text-feedback-danger text-sm">Failed to Retrieve Media Assets</p>
              <p className="text-feedback-danger/90 text-xs mt-0.5">
                {error instanceof Error ? error.message : 'Could not load tenant media assets from cloud storage.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3.5 py-1.5 rounded-xl bg-feedback-danger text-white font-semibold hover:opacity-90 transition-all cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4. Search & Multi-Filter Toolbar */}
      <div className="rounded-2xl bg-white border border-app-border p-4 shadow-[0_1px_2px_rgba(23,23,23,0.04)] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              placeholder="Search assets by filename, room, or project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 text-xs pl-10 pr-9 rounded-control border border-app-border-control bg-app-surface-muted text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary focus:bg-app-surface transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Reset Filters Action */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-feedback-success hover:text-feedback-success transition-colors self-start md:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-app-border">
          {/* Project Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-1">
              Project
            </label>
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
            >
              <option value="ALL">All Projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p.id || p._id} value={p.id || p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="EXTERIOR">Exterior Architecture</option>
              <option value="INTERIOR">Interior Spaces</option>
              <option value="ROOMS">Rooms &amp; Suites</option>
              <option value="FLOOR_PLANS">Floor Plans &amp; Blueprints</option>
              <option value="AMENITIES">Clubhouse &amp; Amenities</option>
              <option value="BROCHURE">Brochures (PDF)</option>
              <option value="VIDEOS">Motion &amp; Video</option>
              <option value="LOGO">Brand Logos</option>
            </select>
          </div>

          {/* Aspect Ratio Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-1">
              Aspect Ratio
            </label>
            <select
              value={ratioFilter}
              onChange={(e) => setRatioFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
            >
              <option value="ALL">All Formats</option>
              <option value="16:9">16:9 Landscape</option>
              <option value="4:5">4:5 Feed Portrait</option>
              <option value="1:1">1:1 Square</option>
              <option value="9:16">9:16 Reel Vertical</option>
              <option value="OTHER">Other / Original</option>
            </select>
          </div>

          {/* Approval Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-1">
              Ad Approval
            </label>
            <select
              value={approvalFilter}
              onChange={(e) => setApprovalFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
            >
              <option value="ALL">All Approvals</option>
              <option value="APPROVED">Approved for Ads</option>
              <option value="PENDING">Pending Review</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5. Main Asset Gallery Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-app-border bg-white p-3 space-y-3 animate-pulse shadow-xs"
            >
              <div className="aspect-[4/3] bg-app-surface-muted rounded-xl" />
              <div className="h-4 bg-app-surface-muted rounded w-3/4" />
              <div className="h-3 bg-app-surface-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredAssets.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-10 h-10 text-ink-subtle" />}
          title="No Media Assets Found"
          description={
            assets.length === 0
              ? 'Your organization has not ingested visual assets yet. Click "Upload Media" to add photography, blueprints, or renders.'
              : 'No photography or assets match your selected filter criteria. Try resetting filters or choosing a different project.'
          }
          actionLabel={assets.length === 0 ? 'Upload First Asset' : 'Reset Filters'}
          onAction={assets.length === 0 ? () => setIsUploadOpen(true) : handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredAssets.map((asset) => {
            const projectName = projectMap.get(asset.projectId || '') || 'General Asset';
            const isVideo = asset.type === 'VIDEO' || asset.mimetype?.includes('video');
            const isPdf = asset.mimetype?.includes('pdf') || asset.type === 'DOCUMENT';
            const isFloorPlan = asset.category === 'FLOOR_PLANS' || asset.roomCategory === 'Floor Plan';

            return (
              <div
                key={asset.id}
                className="rounded-2xl border border-app-border bg-white overflow-hidden shadow-[0_1px_2px_rgba(23,23,23,0.04)] hover:shadow-md hover:border-app-border-strong transition-all flex flex-col justify-between group"
              >
                {/* Media Thumbnail Container */}
                <div className="aspect-[4/3] bg-app-surface-muted overflow-hidden relative border-b border-app-border">
                  {isPdf ? (
                    <div
                      {...clickable(() => setViewingAsset(asset))}
                      className="w-full h-full flex flex-col items-center justify-center p-4 text-ink-muted bg-app-surface-muted cursor-pointer hover:bg-app-surface-muted transition-colors"
                    >
                      <FileText className="w-9 h-9 text-feedback-danger mb-1" />
                      <span className="text-sm font-bold text-ink">PDF Document</span>
                      <span className="text-[11px] text-center mt-1 truncate max-w-full text-ink-subtle">
                        {asset.fileName}
                      </span>
                    </div>
                  ) : isVideo ? (
                    <div
                      className="w-full h-full relative cursor-pointer group"
                      {...clickable(() => setViewingAsset(asset))}
                    >
                      <video
                        src={asset.url}
                        className="w-full h-full object-cover"
                        controls={false}
                        muted
                      />
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                        <div className="h-10 w-10 rounded-full bg-white/90 text-ink flex items-center justify-center shadow-md">
                          <Video className="w-5 h-5 text-feedback-success" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="w-full h-full relative cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${asset.fileName}`}
                      onClick={() => setViewingAsset(asset)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setViewingAsset(asset);
                        }
                      }}
                    >
                      <img loading="lazy" decoding="async"
                        src={asset.url}
                        alt={asset.fileName}
                        className={`w-full h-full transition-transform duration-300 ${
                          isFloorPlan
                            ? 'object-contain p-2 bg-app-surface-muted'
                            : 'object-cover group-hover:scale-105'
                        }`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.parentElement?.querySelector('.asset-fallback');
                          if (fallback) fallback.classList.remove('hidden');
                        }}
                      />
                      <div className="asset-fallback hidden w-full h-full flex flex-col items-center justify-center p-3 text-ink-subtle bg-app-surface-muted text-center">
                        <ImageIcon className="w-8 h-8 mb-1 text-ink-subtle" />
                        <span className="text-xs truncate max-w-full font-medium text-ink">
                          {asset.fileName}
                        </span>
                        <span className="text-xs text-ink-subtle">Preview Unavailable</span>
                      </div>
                    </div>
                  )}

                  {/* Top Left: Aspect Ratio Pill */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
                    <span className="bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {asset.aspectRatio || '16:9'}
                    </span>
                    {asset.isCover && (
                      <span className="bg-feedback-success text-brand-on-primary text-[10px] font-bold px-2 py-0.5 rounded-md">
                        Cover
                      </span>
                    )}
                  </div>

                  {/* Top Right: Status Badge */}
                  <div className="absolute top-2.5 right-2.5 pointer-events-none">
                    <StatusBadge status={asset.approvalStatus || 'PENDING'} />
                  </div>
                </div>

                {/* Asset Metadata & Actions */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="font-bold text-xs truncate text-ink"
                        title={asset.fileName}
                      >
                        {asset.fileName}
                      </p>
                    </div>

                    <p className="text-[11px] text-ink-muted flex items-center gap-1.5 truncate">
                      <Building2 className="w-3 h-3 shrink-0 text-ink-subtle" />
                      <span className="truncate">{projectName}</span>
                    </p>

                    <p className="text-[11px] text-ink-subtle tabular-nums">
                      {asset.roomCategory || 'Exterior'} &bull;{' '}
                      {formatFileSize((asset.fileSizeKb || 0) * 1024)}
                    </p>
                  </div>

                  {/* Quick Action Footer */}
                  <div className="pt-2.5 border-t border-app-border flex items-center justify-between">
                    <div className="flex items-center gap-1 text-ink-muted">
                      {/* Toggle Approval Button */}
                      <button
                        type="button"
                        onClick={() => toggleApproval(asset)}
                        className="p-1.5 hover:bg-app-surface-muted rounded-lg transition-colors cursor-pointer"
                        title={
                          asset.approvalStatus === 'APPROVED'
                            ? 'Mark as Rejected'
                            : 'Mark as Approved'
                        }
                      >
                        {asset.approvalStatus === 'APPROVED' ? (
                          <CheckCircle2 className="w-4 h-4 text-feedback-success" />
                        ) : (
                          <XCircle className="w-4 h-4 text-ink-subtle" />
                        )}
                      </button>

                      {/* Full Preview Button */}
                      <button
                        type="button"
                        onClick={() => setViewingAsset(asset)}
                        className="p-1.5 hover:bg-app-surface-muted rounded-lg hover:text-ink transition-colors cursor-pointer"
                        title="View Full Resolution Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Copy URL */}
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(asset.url, asset.id)}
                        className="p-1.5 hover:bg-app-surface-muted rounded-lg hover:text-ink transition-colors cursor-pointer"
                        title="Copy Asset URL"
                      >
                        {copiedId === asset.id ? (
                          <Check className="w-4 h-4 text-feedback-success" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      {/* Download Link */}
                      <a
                        href={asset.url}
                        download={asset.fileName}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 hover:bg-app-surface-muted rounded-lg hover:text-ink transition-colors cursor-pointer"
                        title="Download Original Asset"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Tags / Metadata Modal */}
                      <button
                        type="button"
                        onClick={() => handleOpenTagModal(asset)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-app-border bg-app-surface-muted text-[11px] font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
                        title="Edit space tags and approval status"
                      >
                        <Tag className="w-3 h-3 text-ink-subtle" />
                        <span>Tags</span>
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleRequestDelete(asset.id, asset.fileName)}
                        className="p-1.5 text-ink-subtle hover:text-feedback-danger hover:bg-feedback-danger-soft rounded-lg transition-colors cursor-pointer"
                        title="Delete asset from vault"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. UPLOAD MEDIA MODAL */}
      <Modal open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <ModalContent className="max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <ModalHeader>
            <ModalTitle className="text-lg font-bold text-ink">
              Upload Media Asset
            </ModalTitle>
            <ModalDescription className="text-xs text-ink-muted">
              Ingest high-resolution real estate photography, video tours, or PDF floor plans into your tenant asset vault.
            </ModalDescription>
          </ModalHeader>

          <div className="space-y-4 py-2">
            {/* File Selection Dropzone or Selected File Card */}
            {selectedFile ? (
              <div className="border border-app-border p-4 bg-app-surface-muted rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-feedback-success-soft text-feedback-success">
                      Ready for Ingestion
                    </span>
                    <span className="text-xs text-ink-muted tabular-nums font-semibold">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearSelectedFile}
                    className="text-ink-subtle hover:text-feedback-danger p-1 cursor-pointer"
                    title="Remove File"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {previewUrl ? (
                  <div className="aspect-video w-full max-h-48 overflow-hidden rounded-xl border border-app-border bg-white flex items-center justify-center">
                    <img loading="lazy" decoding="async" src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="p-4 bg-white border border-app-border rounded-xl flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-feedback-success shrink-0" />
                    <div className="truncate flex-1">
                      <p className="text-xs font-bold truncate text-ink">{selectedFile.name}</p>
                      <p className="text-[11px] text-ink-muted">{selectedFile.type || 'Document File'}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="font-semibold truncate text-ink max-w-[280px]" title={selectedFile.name}>
                    {selectedFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="underline text-feedback-success hover:text-feedback-success font-semibold cursor-pointer"
                  >
                    Change File
                  </button>
                </div>
              </div>
            ) : (
              <div
                {...clickable(() => fileInputRef.current?.click())}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-feedback-success bg-feedback-success-soft'
                    : 'border-app-border bg-app-surface-muted hover:border-app-border-strong hover:bg-app-surface-muted'
                }`}
              >
                <div className="h-12 w-12 rounded-2xl bg-white text-feedback-success flex items-center justify-center mx-auto mb-3 shadow-xs border border-app-border">
                  <UploadCloud className="w-6 h-6 stroke-[2.2]" />
                </div>
                <p className="text-sm font-bold text-ink">
                  {isDragging ? 'Drop file here to upload' : 'Click or Drag high-res photography / PDF here'}
                </p>
                <p className="text-xs text-ink-muted mt-1">
                  Images (JPEG, PNG, WebP, SVG), Videos (MP4, WebM) or PDF blueprints up to 50MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Project & Room Assignment */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Assign Project
                </label>
                <select
                  value={uploadProject}
                  onChange={(e) => setUploadProject(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
                >
                  <option value="">General (No Project)</option>
                  {projects.map((p) => (
                    <option key={p.id || p._id} value={p.id || p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Room / Space Tag *
                </label>
                <select
                  value={uploadRoom}
                  onChange={(e) => setUploadRoom(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
                >
                  <option value="Façade">Façade / Exterior</option>
                  <option value="Living Room">Living Room</option>
                  <option value="Master Bed">Master Bed</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Balcony">Balcony</option>
                  <option value="Amenities">Amenities</option>
                  <option value="Floor Plan">Floor Plan / Blueprint</option>
                </select>
              </div>
            </div>

            {/* Aspect Ratio */}
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Aspect Classification
              </label>
              <select
                value={uploadRatio}
                onChange={(e) => setUploadRatio(e.target.value as MediaAspectRatio)}
                className="w-full h-10 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
              >
                <option value="16:9">16:9 Landscape</option>
                <option value="4:5">4:5 Feed Portrait</option>
                <option value="1:1">1:1 Square</option>
                <option value="9:16">9:16 Reel Vertical</option>
                <option value="OTHER">Other / Original</option>
              </select>
            </div>

            {/* Rights-Consent Checkbox */}
            <div className="border border-app-border p-3.5 rounded-2xl bg-app-surface-muted flex items-start gap-3">
              <input
                type="checkbox"
                id="rightsConsent"
                checked={rightsConsent}
                onChange={(e) => setRightsConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-app-border text-feedback-success focus:ring-brand-primary cursor-pointer"
              />
              <label
                htmlFor="rightsConsent"
                className="text-xs font-medium text-ink select-none cursor-pointer leading-relaxed"
              >
                I confirm this organization holds commercial marketing rights, copyright permissions, and advertising release authorizations for this property visual asset.
              </label>
            </div>
          </div>

          <ModalFooter className="border-t border-app-border pt-4">
            <button
              type="button"
              onClick={() => setIsUploadOpen(false)}
              className="px-4 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!rightsConsent || !selectedFile || uploadMutation.isPending}
              onClick={handleUploadSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary-hover shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UploadCloud className={`w-3.5 h-3.5 ${uploadMutation.isPending ? 'animate-spin' : ''}`} />
              <span>{uploadMutation.isPending ? 'Uploading...' : 'Upload Asset'}</span>
            </button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 7. TAG / METADATA EDIT MODAL */}
      <Modal open={Boolean(editingAsset)} onOpenChange={(open) => !open && setEditingAsset(null)}>
        <ModalContent className="max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <ModalHeader>
            <ModalTitle className="text-lg font-bold text-ink">
              Edit Asset Metadata Tags
            </ModalTitle>
            <ModalDescription className="text-xs text-ink-muted">
              Assign space categories, room classifications, and marketing approval status.
            </ModalDescription>
          </ModalHeader>

          <div className="space-y-4 py-2">
            <div className="text-xs bg-app-surface-muted border border-app-border p-3 rounded-xl text-ink-muted">
              File: <strong className="text-ink font-bold">{editingAsset?.fileName}</strong>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Room / Space
                </label>
                <select
                  value={tagRoom}
                  onChange={(e) => setTagRoom(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
                >
                  <option value="Façade">Façade / Exterior</option>
                  <option value="Living Room">Living Room</option>
                  <option value="Master Bed">Master Bed</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Balcony">Balcony</option>
                  <option value="Amenities">Amenities</option>
                  <option value="Floor Plan">Floor Plan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Approval Status
                </label>
                <select
                  value={tagStatus}
                  onChange={(e) => setTagStatus(e.target.value as MediaApprovalStatus)}
                  className="w-full h-10 px-3 text-xs rounded-control border border-app-border-control bg-app-surface text-ink focus:outline-none focus:ring-2 focus:ring-brand-primary cursor-pointer"
                >
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending Review</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          <ModalFooter className="border-t border-app-border pt-4">
            <button
              type="button"
              onClick={() => setEditingAsset(null)}
              className="px-4 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={patchMutation.isPending}
              onClick={handleSaveTags}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary-hover shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Check className={`w-3.5 h-3.5 ${patchMutation.isPending ? 'animate-spin' : ''}`} />
              <span>{patchMutation.isPending ? 'Saving...' : 'Save Metadata'}</span>
            </button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 8. FULL ASSET PREVIEW MODAL */}
      <Modal open={Boolean(viewingAsset)} onOpenChange={(open) => !open && setViewingAsset(null)}>
        <ModalContent className="max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
          <ModalHeader>
            <div className="flex items-center justify-between gap-3">
              <ModalTitle className="text-lg font-bold text-ink truncate">
                {viewingAsset?.fileName}
              </ModalTitle>
              <span className="text-xs text-ink-muted tabular-nums shrink-0">
                {viewingAsset && formatFileSize((viewingAsset.fileSizeKb || 0) * 1024)}
              </span>
            </div>
            <ModalDescription className="text-xs text-ink-muted flex items-center gap-2">
              <span>{viewingAsset?.roomCategory || 'Exterior'}</span>
              <span>&bull;</span>
              <span>Aspect: {viewingAsset?.aspectRatio || '16:9'}</span>
              <span>&bull;</span>
              <span>Status: {viewingAsset?.approvalStatus || 'APPROVED'}</span>
            </ModalDescription>
          </ModalHeader>

          {/* Media Player / Canvas Container */}
          <div className="py-2 flex items-center justify-center bg-slate-950 rounded-2xl overflow-hidden max-h-[65vh]">
            {viewingAsset?.mimetype?.includes('pdf') || viewingAsset?.type === 'DOCUMENT' ? (
              <div className="p-12 text-center text-white space-y-3">
                <FileText className="w-16 h-16 mx-auto text-feedback-danger" />
                <p className="text-sm font-bold">{viewingAsset.fileName}</p>
                <p className="text-xs text-ink-subtle">PDF Architectural Blueprint Document</p>
              </div>
            ) : viewingAsset?.mimetype?.includes('video') || viewingAsset?.type === 'VIDEO' ? (
              <video
                src={viewingAsset.url}
                controls
                className="max-h-[60vh] w-auto mx-auto"
                autoPlay
              />
            ) : viewingAsset ? (
              <img loading="lazy" decoding="async"
                src={viewingAsset.url}
                alt={viewingAsset.fileName}
                className="max-h-[60vh] w-auto object-contain mx-auto"
              />
            ) : null}
          </div>

          <ModalFooter className="border-t border-app-border pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
              <span className="text-xs text-ink-muted tabular-nums">
                Uploaded: {viewingAsset?.uploadedAt ? formatDisplayDate(viewingAsset.uploadedAt) : 'Recent'}
              </span>
              <div className="flex items-center gap-2">
                {viewingAsset && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(viewingAsset.url, viewingAsset.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-ink-subtle" />
                      <span>Copy Link</span>
                    </button>
                    <a
                      href={viewingAsset.url}
                      download={viewingAsset.fileName}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-ink-subtle" />
                      <span>Download</span>
                    </a>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setViewingAsset(null)}
                  className="px-4 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary-hover transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 9. DELETE ASSET CONFIRMATION MODAL */}
      <Modal open={Boolean(assetToDelete)} onOpenChange={(open) => !open && setAssetToDelete(null)}>
        <ModalContent className="max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
          <ModalHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-feedback-danger-soft text-feedback-danger flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <ModalTitle className="text-base font-bold text-ink">
                  Delete Media Asset
                </ModalTitle>
                <ModalDescription className="text-xs text-ink-muted">
                  Permanent vault removal confirmation
                </ModalDescription>
              </div>
            </div>
          </ModalHeader>

          <div className="p-3.5 rounded-xl bg-feedback-danger-soft/50 border border-app-border text-xs text-feedback-danger space-y-1.5">
            <p>
              Are you sure you want to permanently delete{' '}
              <strong className="text-feedback-danger font-bold break-all">"{assetToDelete?.fileName}"</strong>?
            </p>
            <p className="text-[11px] text-feedback-danger">
              This action cannot be undone. Any active ad campaigns referencing this storage asset will require updated creative visuals.
            </p>
          </div>

          <ModalFooter className="border-t border-app-border pt-4">
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={() => setAssetToDelete(null)}
              className="px-4 py-2 rounded-xl border border-app-border bg-white text-xs font-semibold text-ink hover:bg-app-surface-muted transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-feedback-danger hover:opacity-90 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Trash2 className={`w-3.5 h-3.5 ${deleteMutation.isPending ? 'animate-spin' : ''}`} />
              <span>{deleteMutation.isPending ? 'Deleting...' : 'Permanently Delete'}</span>
            </button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
