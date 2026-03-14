"use client";

import React, { useState } from "react";
import { Star, MessageCircle, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  author: string;
  date: string;
}

interface ItemReviewsProps {
  productId?: string | null;
}

const ItemReviews: React.FC<ItemReviewsProps> = ({ productId }) => {
  // Mock data for initial reviews
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: "r1",
      rating: 5,
      title: "Absolutely delicious!",
      content: "This was exactly what I was hoping for. The flavors are perfectly balanced. Will definitely order again.",
      author: "Alex Johnson",
      date: new Date(Date.now() - 86400000 * 2).toLocaleDateString(), // 2 days ago
    },
    {
      id: "r2",
      rating: 4,
      title: "Great taste, good portion",
      content: "Really enjoyed this dish. Fast delivery and it was still hot. Only giving 4 stars because I wish there was a bit more sauce.",
      author: "Sarah Smith",
      date: new Date(Date.now() - 86400000 * 5).toLocaleDateString(), // 5 days ago
    }
  ]);

  const [isWriting, setIsWriting] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    title: "",
    content: "",
    author: "",
    email: ""
  });
  const [hoveredRating, setHoveredRating] = useState(0);

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, rev) => acc + rev.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  const handleRatingClick = (rating: number) => {
    setNewReview({ ...newReview, rating });
  };

  const handleCancel = () => {
    setIsWriting(false);
    setNewReview({ rating: 0, title: "", content: "", author: "", email: "" });
    setHoveredRating(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReview.rating === 0 || !newReview.title || !newReview.content || !newReview.author) {
      // Basic validation
      return;
    }

    const review: Review = {
      id: `r${Date.now()}`,
      rating: newReview.rating,
      title: newReview.title,
      content: newReview.content,
      author: newReview.author,
      date: new Date().toLocaleDateString(),
    };

    setReviews([review, ...reviews]);
    handleCancel();
  };

  return (
    <div className="mt-8 pt-8 border-t border-gray-100 font-inter">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold font-montserrat text-gray-900">Customer Reviews</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={`avg-${star}`}
                  className={`w-4 h-4 ${
                    star <= Number(averageRating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-gray-200 text-gray-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-gray-700">{averageRating}</span>
            <span className="text-sm text-gray-500">({reviews.length} reviews)</span>
          </div>
        </div>
        
        {!isWriting && (
          <Button 
            onClick={() => setIsWriting(true)}
            className="bg-white border-2 border-primary text-primary hover:bg-primary/5 rounded-xl font-semibold h-10 px-4 transition-colors"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Write a Review
          </Button>
        )}
      </div>

      {/* Write a Review Form */}
      {isWriting && (
        <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
          <h4 className="text-lg font-bold text-center font-montserrat text-gray-900 mb-6">Write a review</h4>
          
          <form onSubmit={handleSubmit} className="space-y-5 max-w-xl mx-auto">
            {/* Rating Selection */}
            <div className="flex flex-col items-center">
              <label className="text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={`rate-${star}`}
                    type="button"
                    onClick={() => handleRatingClick(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoveredRating || newReview.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-transparent text-gray-300 stroke-[1.5px]"
                      } transition-colors duration-200`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label htmlFor="reviewTitle" className="block text-sm font-medium text-gray-700 mb-1 text-center">
                Review Title
              </label>
              <input
                id="reviewTitle"
                type="text"
                placeholder="Give your review a title"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow bg-white text-gray-900"
              />
            </div>

            {/* Review Content */}
            <div>
              <label htmlFor="reviewContent" className="block text-sm font-medium text-gray-700 mb-1 text-center">
                Review Content
              </label>
              <textarea
                id="reviewContent"
                placeholder="Start writing here..."
                value={newReview.content}
                onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                required
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow resize-none bg-white text-gray-900"
              />
            </div>

            {/* User Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-1.5 text-center px-1 h-10 flex items-center justify-center">
                  <span>Display Name <span className="text-xs text-gray-400 font-normal block sm:inline leading-none mt-0.5 sm:mt-0 sm:ml-1">(Displayed publicly)</span></span>
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={newReview.author}
                  onChange={(e) => setNewReview({ ...newReview, author: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow bg-white text-gray-900 h-11"
                />
              </div>
              <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-1.5 text-center px-1 h-10 flex items-center justify-center">
                  <span>Email Address <span className="text-xs text-gray-400 font-normal block sm:inline leading-none mt-0.5 sm:mt-0 sm:ml-1">(Optional)</span></span>
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={newReview.email}
                  onChange={(e) => setNewReview({ ...newReview, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow bg-white text-gray-900 h-11"
                />
              </div>
            </div>

            {/* Privacy Disclaimer */}
            <p className="text-xs text-center text-gray-500 max-w-sm mx-auto mt-4 leading-relaxed">
              How we use your data: We'll only contact you about the review you left, and only if necessary. By submitting your review, you agree to our terms and privacy policies.
            </p>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-3 pt-4 border-t border-gray-200/60 mt-6">
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
                className="h-11 px-6 rounded-xl font-semibold border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Cancel Review
              </Button>
              <Button
                type="submit"
                className="h-11 px-6 rounded-xl font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                disabled={newReview.rating === 0 || !newReview.title || !newReview.content || !newReview.author}
              >
                Submit Review
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-500">
                    <UserCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{review.author}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={`list-${review.id}-${star}`}
                            className={`w-3.5 h-3.5 ${
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-gray-200 text-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500 block">• {review.date}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 pl-13 sm:pl-0">
                <h5 className="font-bold text-gray-900 text-sm mb-1">{review.title}</h5>
                <p className="text-gray-600 text-sm leading-relaxed">{review.content}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No reviews yet.</p>
            <p className="text-gray-500 text-sm mt-1">Be the first to review this item!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemReviews;
