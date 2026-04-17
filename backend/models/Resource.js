const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    gumroadLink: {
      type: String,
      required: [true, 'Please provide a Gumroad link'],
    },
    thumbnail: {
      type: String,
      required: [true, 'Please provide a thumbnail URL'],
    },
    verticalImage: {
      type: String,
      default: '',
    },
    benefits: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      default: 'General',
    },
    slug: {
      type: String,
      required: [true, 'Please provide a slug'],
      unique: true,
    },
    pinterestTitle: {
      type: String,
    },
    pinterestDescription: {
      type: String,
    },
    keywords: {
      type: [String],
      default: [],
    },
    clicks: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', ResourceSchema);
