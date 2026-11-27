import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  FileText,
  Flag,
  Star,
  X,
} from 'lucide-react';
import { formatBytes, formatDate, useApp } from '../context/AppContext';
import { createDemoPdfUrl } from '../data/demoData';

export function ResourcePreviewModal() {
  const {
    previewResource,
    closePreview,
    downloadResource,
    bookmarks,
    toggleBookmark,
    reviews,
    submitReview,
    submitReport,
  } = useApp();

  const [viewMode, setViewMode] = useState<'summary' | 'pdf'>('summary');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Broken or unreadable PDF');
  const [reportDetails, setReportDetails] = useState('');

  const pdfSrc = useMemo(() => {
    if (!previewResource) return '';
    return previewResource.fileUrl || createDemoPdfUrl(previewResource);
  }, [previewResource]);

  useEffect(() => {
    setViewMode('summary');
    setReportOpen(false);
    setComment('');
    setRating(5);
  }, [previewResource?.id]);

  if (!previewResource) return null;

  const isBookmarked = bookmarks.includes(previewResource.id);
  const resourceReviews = reviews.filter((r) => r.resourceId === previewResource.id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await submitReview(previewResource.id, rating, comment);
    setComment('');
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReport(previewResource.id, reportReason, reportDetails);
    setReportDetails('');
    setReportOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-violet-600 dark:text-violet-400">
              <span>{previewResource.category}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>{previewResource.subject}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span>Semester {previewResource.semester}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white truncate">
              {previewResource.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={closePreview}
            aria-label="Close preview"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('summary')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'summary'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Document Reader
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'pdf'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Embedded PDF View
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(previewResource.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={() => setReportOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Flag className="h-3.5 w-3.5" />
              Report
            </button>

            <button
              type="button"
              onClick={() => downloadResource(previewResource)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF ({formatBytes(previewResource.fileSizeBytes)})
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Preview / Reader */}
          <div className="lg:col-span-2 space-y-4">
            {reportOpen && (
              <form
                onSubmit={handleReportSubmit}
                className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                    Report Inappropriate or Incorrect Content
                  </h3>
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="Broken or unreadable PDF">Broken or unreadable PDF</option>
                  <option value="Wrong subject or semester tag">Wrong subject or semester tag</option>
                  <option value="Copyright / Spam content">Copyright / Spam content</option>
                  <option value="Inappropriate material">Inappropriate material</option>
                </select>
                <textarea
                  rows={2}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Optional details for moderators..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white"
                >
                  Submit Report
                </button>
              </form>
            )}

            {viewMode === 'pdf' ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 overflow-hidden h-[460px]">
                <iframe
                  title={previewResource.title}
                  src={pdfSrc}
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-6 space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600 text-white shrink-0">
                      <FileText className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {previewResource.fileName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {previewResource.college} · {previewResource.course} ({previewResource.branch})
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Description
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {previewResource.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Document Contents Preview
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {(previewResource.previewHighlights &&
                    previewResource.previewHighlights.length > 0
                      ? previewResource.previewHighlights
                      : [
                          `Core concepts and unit summaries for ${previewResource.subject}`,
                          `Formatted for ${previewResource.course} ${previewResource.branch} Semester ${previewResource.semester}`,
                          'Ready to download as a clean printable PDF',
                        ]
                    ).map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-mono text-xs text-violet-600 dark:text-violet-400 mt-0.5 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Shared by {previewResource.uploaderName}</span>
                  <span className="tabular-nums">
                    {previewResource.downloadsCount} downloads · Uploaded {formatDate(previewResource.createdAt)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Ratings & Reviews */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Ratings & Reviews
                </h3>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  {previewResource.avgRating > 0 ? previewResource.avgRating.toFixed(1) : 'New'}
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    ({resourceReviews.length})
                  </span>
                </span>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      aria-label={`Rate ${num} stars`}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          num <= rating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {rating}/5
                  </span>
                </div>

                <textarea
                  rows={2}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how helpful these notes were..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-slate-900 dark:bg-violet-600 hover:bg-slate-800 dark:hover:bg-violet-500 text-xs font-medium text-white transition-colors"
                >
                  Post Review
                </button>
              </form>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {resourceReviews.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                  No reviews yet. Be the first to rate this resource.
                </p>
              ) : (
                resourceReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {rev.userName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs text-amber-600 dark:text-amber-400 tabular-nums">
                        <Star className="h-3 w-3 fill-current" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
