// src/components/comments/CommentSection.tsx
import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Reply, Trash2, Flag, Send, CornerDownRight } from 'lucide-react';
import { Comment } from '../../types/manga';
import { getComments, addComment, deleteComment } from '../../services/commentService';
import { formatRelativeTime } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/ToastContext';
import { Modal } from '../ui/Modal';
import { submitReport } from '../../services/analyticsService';

interface CommentSectionProps {
  targetType: 'manga' | 'chapter' | 'book' | 'anime';
  targetId: string;
  targetTitle?: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  targetType,
  targetId,
  targetTitle = 'Content',
}) => {
  const { user, profile } = useAuth();
  const { success, error } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportCommentId, setReportCommentId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<'spam' | 'inappropriate' | 'harassment' | 'other'>('spam');
  const [reportDetails, setReportDetails] = useState('');

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await getComments(targetType, targetId);
      setComments(data);
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [targetType, targetId]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      error('Please sign in to post a comment.');
      return;
    }
    if (!newComment.trim()) return;

    try {
      const added = await addComment(
        user.id,
        targetType,
        targetId,
        newComment.trim(),
        null,
        profile
      );
      setComments((prev) => [added, ...prev]);
      setNewComment('');
      success('Comment posted!');
    } catch (err: any) {
      error(err.message || 'Failed to post comment');
    }
  };

  const handlePostReply = async (parentId: string) => {
    if (!user || !profile) {
      error('Please sign in to reply.');
      return;
    }
    if (!replyText.trim()) return;

    try {
      const added = await addComment(
        user.id,
        targetType,
        targetId,
        replyText.trim(),
        parentId,
        profile
      );
      setComments((prev) => [...prev, added]);
      setReplyingTo(null);
      setReplyText('');
      success('Reply posted!');
    } catch (err: any) {
      error(err.message || 'Failed to reply');
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId && c.parent_id !== commentId));
      success('Comment removed');
    } catch (err: any) {
      error(err.message || 'Failed to delete comment');
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !reportCommentId) return;

    try {
      await submitReport(
        user.id,
        profile.username,
        'comment',
        reportCommentId,
        `Comment on ${targetTitle}`,
        {
          reason: reportReason,
          description: reportDetails || 'Reported by user for community safety review.',
        }
      );
      setReportModalOpen(false);
      setReportCommentId(null);
      setReportDetails('');
      success('Report submitted for moderator review.');
    } catch (err: any) {
      error(err.message || 'Failed to submit report');
    }
  };

  const topLevelComments = comments.filter((c) => !c.parent_id);
  const getReplies = (parentId: string) => comments.filter((c) => c.parent_id === parentId);

  return (
    <div className="bg-[#121214] border border-white/5 rounded-2xl p-4 sm:p-6 space-y-6">
      <div className="flex items-center gap-2 pb-4 border-b border-white/5">
        <MessageSquare className="w-5 h-5 text-[#FF4D00]" />
        <h3 className="font-bold text-white text-base">
          Community Discussion ({comments.length})
        </h3>
      </div>

      {/* Input box */}
      <form onSubmit={handlePostComment} className="flex gap-3">
        <img
          src={profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
          alt="Avatar"
          className="w-9 h-9 rounded-full object-cover bg-black shrink-0 border border-white/10 mt-1"
        />
        <div className="flex-1">
          <textarea
            id="comment-input-content"
            rows={2}
            placeholder={
              user
                ? 'Join the conversation... Keep it respectful and constructive!'
                : 'Sign in to join the discussion.'
            }
            disabled={!user}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-3 bg-[#050505] border border-white/10 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#FF4D00] transition-colors disabled:opacity-60"
          />
          <div className="flex justify-end mt-2">
            <button
              id="btn-post-comment"
              type="submit"
              disabled={!user || !newComment.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF4D00] hover:bg-[#FF6A00] disabled:opacity-50 text-white text-xs font-bold rounded-full shadow-lg shadow-[#FF4D00]/25 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Comment</span>
            </button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4 pt-2">
        {loading ? (
          <div className="py-8 text-center text-xs text-gray-500">Loading comments...</div>
        ) : topLevelComments.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-500">
            No comments yet. Be the first to share your thoughts!
          </div>
        ) : (
          topLevelComments.map((comment) => {
            const replies = getReplies(comment.id);
            const isAuthor = user?.id === comment.user_id;

            return (
              <div key={comment.id} className="p-4 bg-[#1A1A1D] border border-white/5 rounded-xl space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={comment.user?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'}
                      alt={comment.user?.username || 'User'}
                      className="w-7 h-7 rounded-full object-cover bg-black"
                    />
                    <div>
                      <span className="text-xs font-bold text-white">
                        {comment.user?.display_name || 'Reader'}
                      </span>
                      <span className="text-[10px] text-gray-500 ml-2">
                        {formatRelativeTime(comment.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    {isAuthor ? (
                      <button
                        id={`btn-delete-cmt-${comment.id}`}
                        onClick={() => handleDelete(comment.id)}
                        className="p-1 hover:text-rose-400 transition-colors"
                        title="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        id={`btn-report-cmt-${comment.id}`}
                        onClick={() => {
                          setReportCommentId(comment.id);
                          setReportModalOpen(true);
                        }}
                        className="p-1 hover:text-amber-400 transition-colors"
                        title="Report comment"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-gray-300 leading-relaxed pl-9">
                  {comment.content}
                </p>

                <div className="pl-9 flex items-center gap-4 text-xs text-gray-400">
                  <button
                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                    className="flex items-center gap-1 hover:text-[#FF4D00] transition-colors font-medium"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    Reply
                  </button>
                </div>

                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <div className="pl-9 pt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-[#050505] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-[#FF4D00]"
                    />
                    <button
                      onClick={() => handlePostReply(comment.id)}
                      className="px-3 py-1.5 bg-[#FF4D00] text-white rounded-full text-xs font-bold hover:bg-[#FF6A00]"
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => setReplyingTo(null)}
                      className="px-3 py-1.5 bg-white/10 text-gray-300 rounded-full text-xs hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Nested Replies */}
                {replies.length > 0 && (
                  <div className="pl-9 pt-2 space-y-2.5 border-l-2 border-white/10 ml-4">
                    {replies.map((reply) => (
                      <div key={reply.id} className="p-2.5 bg-[#121214] rounded-lg space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <CornerDownRight className="w-3 h-3 text-[#FF4D00] shrink-0" />
                            <span className="font-bold text-white">
                              {reply.user?.display_name || 'User'}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              {formatRelativeTime(reply.created_at)}
                            </span>
                          </div>
                          {user?.id === reply.user_id && (
                            <button
                              onClick={() => handleDelete(reply.id)}
                              className="text-gray-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-gray-300 pl-5">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Content to Moderators"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">Reason for Report</label>
            <select
              value={reportReason}
              onChange={(e: any) => setReportReason(e.target.value)}
              className="w-full p-2.5 bg-[#050505] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#FF4D00]"
            >
              <option value="spam">Spam / Advertisements</option>
              <option value="inappropriate">Inappropriate / Explicit Material</option>
              <option value="harassment">Harassment / Hate Speech</option>
              <option value="other">Other Violation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">Additional Context</label>
            <textarea
              rows={3}
              placeholder="Explain why this content violates community safety guidelines..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-3 bg-[#050505] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FF4D00]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="px-4 py-2 bg-white/10 text-gray-300 rounded-full text-xs font-medium hover:bg-white/20"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-full text-xs font-semibold"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
