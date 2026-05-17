import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { commentAPI } from '../services/api.service';
import { FiMessageSquare, FiSend, FiTrendingUp, FiUsers } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const CommentSection = ({ articleId, onCommentAdded }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [newComment, setNewComment] = useState('');

  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await commentAPI.getCommentsByArticle(articleId);
      setComments(res.data.data || []);
    } catch (err) {
      setError('Failed to load comments');
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  // Submit comment
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await commentAPI.createComment({
        article_id: articleId,
        content: newComment,
        parent_id: replyingTo || null
      });
      setNewComment('');
      setReplyingTo(null);
      fetchComments();
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      setError('Failed to post comment');
    }
  };

  // Initial load
  React.useEffect(() => {
    fetchComments();
  }, [articleId]);

  if (loading && comments.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <FiMessageSquare className="h-5 w-5 text-primary-600" />
          <h2 className="text-xl font-bold text-gray-900">Comments</h2>
        </div>
        <span className="text-sm text-gray-500">{comments.length} Comments</span>
      </div>

      {/* Comments List */}
      <div className="p-6 space-y-4">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} onReply={() => setReplyingTo(comment.id)} userId={user?.id} />
          ))
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </div>

      {/* Add Comment Form */}
      {user ? (
        <div className="p-6 border-t border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center space-x-3">
              <img
                src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                alt={user.username}
                className="h-10 w-10 rounded-full border border-gray-200"
              />
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  rows="3"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors resize-y placeholder:text-gray-400"
                />
                {replyingTo && (
                  <div className="mt-2 text-xs text-gray-500">
                    Replying to <span className="font-medium">@username</span>{' '}
                    <button type="button" onClick={() => setReplyingTo(null)} className="underline hover:text-primary-600">
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            <button
              type="submit"
              disabled={!newComment.trim() || loading}
              className="btn-primary px-6 py-3"
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        </div>
      ) : (
        <div className="p-6 text-center bg-gray-50">
          <p className="text-gray-500">
            <a href="/login" className="text-primary-600 hover:text-primary-800 font-medium">
              Sign in to join the conversation
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

const CommentItem = ({ comment, onReply, userId }) => {
  return (
    <div className="flex space-x-4">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <img
          src={comment.author_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author_name}`}
          alt={comment.author_name}
          className="h-10 w-10 rounded-full border border-gray-200"
        />
      </div>
      
      {/* Comment Content */}
      <div className="flex-1">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center space-x-2">
            <h3 className="font-semibold text-gray-900">{comment.author_name}</h3>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-400">
              {comment.created_at ? formatDistanceToNow(new Date(comment.created_at), { addSuffix: true }) : 'Just now'}
            </span>
          </div>
          {userId === comment.user_id && (
            <div className="flex items-center space-x-2">
              <button onClick={() => {}} className="text-xs text-gray-500 hover:text-primary-600">
                Edit
              </button>
              <button onClick={() => {}} className="text-xs text-red-500 hover:text-red-600">
                Delete
              </button>
            </div>
          )}
        </div>
        
        <p className="text-gray-700">{comment.content}</p>
        
        {/* Comment Actions */}
        <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
          <button onClick={() => {}} className="flex items-center space-x-1 hover:text-primary-600">
            <FiTrendingUp className="h-4 w-4" />
            <span>{comment.likes_count || 0}</span>
          </button>
          <button onClick={() => onReply(comment.id)} className="flex items-center space-x-1 hover:text-primary-600">
            Reply
          </button>
        </div>
        
        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 pl-4 border-l-2 border-gray-200">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} onReply={onReply} userId={userId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;