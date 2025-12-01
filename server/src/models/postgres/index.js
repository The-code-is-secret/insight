/**
 * Database Models Index
 * 
 * Imports all models and defines their associations.
 */

const User = require('./User');
const Branch = require('./Branch');
const Note = require('./Note');
const Subject = require('./Subject');
const Pyq = require('./Pyq');
const Syllabus = require('./Syllabus');
const Book = require('./Book');
const MarketplaceListing = require('./MarketplaceListing');
const FeedPost = require('./FeedPost');
const FeedComment = require('./FeedComment');
const Blog = require('./Blog');
const BlogComment = require('./BlogComment');
const BlogVote = require('./BlogVote');
const Professor = require('./Professor');
const ProfessorReview = require('./ProfessorReview');
const CourseReview = require('./CourseReview');
const StudyGroup = require('./StudyGroup');
const Event = require('./Event');
const LostFound = require('./LostFound');
const Opportunity = require('./Opportunity');

/**
 * Define associations between models
 */

// User-Branch associations
User.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'branch'
});

Branch.hasMany(User, {
  foreignKey: 'branch_id',
  as: 'students'
});

// Branch-Subject associations
Branch.hasMany(Subject, {
  foreignKey: 'branch_id',
  as: 'subjects'
});

Subject.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'branch'
});

// Note associations
Note.belongsTo(User, {
  foreignKey: 'uploaded_by',
  as: 'uploader'
});

Note.belongsTo(User, {
  foreignKey: 'approved_by',
  as: 'approver'
});

User.hasMany(Note, {
  foreignKey: 'uploaded_by',
  as: 'uploaded_notes'
});

// Subject-Pyq associations
Subject.hasMany(Pyq, {
  foreignKey: 'subject_id',
  as: 'pyqs'
});

Pyq.belongsTo(Subject, {
  foreignKey: 'subject_id',
  as: 'subject'
});

User.hasMany(Pyq, {
  foreignKey: 'uploader_id',
  as: 'uploaded_pyqs'
});

Pyq.belongsTo(User, {
  foreignKey: 'uploader_id',
  as: 'uploader'
});

// Subject-Syllabus associations
Subject.hasMany(Syllabus, {
  foreignKey: 'subject_id',
  as: 'syllabi'
});

Syllabus.belongsTo(Subject, {
  foreignKey: 'subject_id',
  as: 'subject'
});

Branch.hasMany(Syllabus, {
  foreignKey: 'branch_id',
  as: 'syllabi'
});

Syllabus.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'branch'
});

User.hasMany(Syllabus, {
  foreignKey: 'uploader_id',
  as: 'uploaded_syllabi'
});

Syllabus.belongsTo(User, {
  foreignKey: 'uploader_id',
  as: 'uploader'
});

// User-Book associations
User.hasMany(Book, {
  foreignKey: 'uploader_id',
  as: 'uploaded_books'
});

Book.belongsTo(User, {
  foreignKey: 'uploader_id',
  as: 'uploader'
});

// Note: Books have subject_ids as an array field, not a direct foreign key
// Subject relationship is handled in application logic

// Marketplace associations
User.hasMany(MarketplaceListing, {
  foreignKey: 'seller_id',
  as: 'listings'
});

MarketplaceListing.belongsTo(User, {
  foreignKey: 'seller_id',
  as: 'seller'
});

MarketplaceListing.belongsTo(User, {
  foreignKey: 'sold_to',
  as: 'buyer'
});

// Feed associations
User.hasMany(FeedPost, {
  foreignKey: 'author_id',
  as: 'posts'
});

FeedPost.belongsTo(User, {
  foreignKey: 'author_id',
  as: 'author'
});

FeedPost.hasMany(FeedComment, {
  foreignKey: 'post_id',
  as: 'comments',
  onDelete: 'CASCADE'
});

FeedComment.belongsTo(FeedPost, {
  foreignKey: 'post_id',
  as: 'post'
});

User.hasMany(FeedComment, {
  foreignKey: 'author_id',
  as: 'feed_comments'
});

FeedComment.belongsTo(User, {
  foreignKey: 'author_id',
  as: 'author'
});

// Self-referential for nested feed comments
FeedComment.hasMany(FeedComment, {
  foreignKey: 'parent_comment_id',
  as: 'replies',
  onDelete: 'CASCADE'
});

FeedComment.belongsTo(FeedComment, {
  foreignKey: 'parent_comment_id',
  as: 'parent_comment'
});

// Blog associations
User.hasMany(Blog, {
  foreignKey: 'author_id',
  as: 'blogs'
});

Blog.belongsTo(User, {
  foreignKey: 'author_id',
  as: 'author'
});

Blog.hasMany(BlogComment, {
  foreignKey: 'blog_id',
  as: 'comments',
  onDelete: 'CASCADE'
});

BlogComment.belongsTo(Blog, {
  foreignKey: 'blog_id',
  as: 'blog'
});

User.hasMany(BlogComment, {
  foreignKey: 'author_id',
  as: 'blog_comments'
});

BlogComment.belongsTo(User, {
  foreignKey: 'author_id',
  as: 'author'
});

// Self-referential for nested blog comments
BlogComment.hasMany(BlogComment, {
  foreignKey: 'parent_comment_id',
  as: 'replies',
  onDelete: 'CASCADE'
});

BlogComment.belongsTo(BlogComment, {
  foreignKey: 'parent_comment_id',
  as: 'parent_comment'
});

// Blog Vote associations
Blog.hasMany(BlogVote, {
  foreignKey: 'blog_id',
  as: 'votes',
  onDelete: 'CASCADE'
});

BlogVote.belongsTo(Blog, {
  foreignKey: 'blog_id',
  as: 'blog'
});

User.hasMany(BlogVote, {
  foreignKey: 'user_id',
  as: 'blog_votes'
});

BlogVote.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Professor associations
Branch.hasMany(Professor, {
  foreignKey: 'branch_id',
  as: 'professors'
});

Professor.belongsTo(Branch, {
  foreignKey: 'branch_id',
  as: 'branch'
});

Professor.hasMany(ProfessorReview, {
  foreignKey: 'professor_id',
  as: 'reviews'
});

ProfessorReview.belongsTo(Professor, {
  foreignKey: 'professor_id',
  as: 'professor'
});

User.hasMany(ProfessorReview, {
  foreignKey: 'reviewer_id',
  as: 'professor_reviews'
});

ProfessorReview.belongsTo(User, {
  foreignKey: 'reviewer_id',
  as: 'reviewer'
});

Subject.hasMany(ProfessorReview, {
  foreignKey: 'subject_id',
  as: 'professor_reviews'
});

ProfessorReview.belongsTo(Subject, {
  foreignKey: 'subject_id',
  as: 'subject'
});

// Course Review associations
Subject.hasMany(CourseReview, {
  foreignKey: 'subject_id',
  as: 'course_reviews'
});

CourseReview.belongsTo(Subject, {
  foreignKey: 'subject_id',
  as: 'subject'
});

User.hasMany(CourseReview, {
  foreignKey: 'reviewer_id',
  as: 'course_reviews'
});

CourseReview.belongsTo(User, {
  foreignKey: 'reviewer_id',
  as: 'reviewer'
});

// Study Group associations
User.hasMany(StudyGroup, {
  foreignKey: 'creator_id',
  as: 'created_study_groups'
});

StudyGroup.belongsTo(User, {
  foreignKey: 'creator_id',
  as: 'creator'
});

// Event associations
User.hasMany(Event, {
  foreignKey: 'organizer_id',
  as: 'organized_events'
});

Event.belongsTo(User, {
  foreignKey: 'organizer_id',
  as: 'organizer'
});

// Lost & Found associations
User.hasMany(LostFound, {
  foreignKey: 'reporter_id',
  as: 'reported_items'
});

LostFound.belongsTo(User, {
  foreignKey: 'reporter_id',
  as: 'reporter'
});

LostFound.belongsTo(User, {
  foreignKey: 'claimed_by',
  as: 'claimer'
});

// Opportunity associations
User.hasMany(Opportunity, {
  foreignKey: 'poster_id',
  as: 'posted_opportunities'
});

Opportunity.belongsTo(User, {
  foreignKey: 'poster_id',
  as: 'poster'
});

/**
 * Export all models
 */
module.exports = {
  User,
  Branch,
  Note,
  Subject,
  Pyq,
  Syllabus,
  Book,
  MarketplaceListing,
  FeedPost,
  FeedComment,
  Blog,
  BlogComment,
  BlogVote,
  Professor,
  ProfessorReview,
  CourseReview,
  StudyGroup,
  Event,
  LostFound,
  Opportunity
};
