const blogsRouter = require('express').Router()
const Blog = require('../models/blogs')
const userExtractor = require('../utils/middleware').userExtractor


blogsRouter.get('/',  async (request, response, next) => {
  try {
    const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
    response.json(blogs)
  } catch (error) {
    next(error)
  }
})

blogsRouter.post('/', userExtractor, async (request, response, next) => {
  if (!request.body.title || !request.body.url) {
    return response.status(400).end()
  }
  const user = request.user

  const blog = new Blog(request.body)

  try {
    blog.user = user._id
    user.blogs = user.blogs.concat(blog._id)
    await user.save()
    const result = await blog.save()
    const populatedResult = await result.populate('user', { username: 1, name: 1 })
    response.status(201).json(populatedResult)
  } catch (error) {
    next(error)
  }
})

blogsRouter.delete('/:id', userExtractor, async (request, response, next) => {
  try {

    if (!request.params.id) {
      return response.status(400).end()
    }
    const user = request.user

    const blogToDelete = await Blog.findById(request.params.id)
    if (!blogToDelete) {
      return response.status(404).end()
    }
    if (blogToDelete.user.toString() !== user.id) {
      return response.status(403).json({ error: 'forbidden' })
    }

    user.blogs = user.blogs.filter(blogId => blogId.toString() !== blogToDelete._id.toString())

    await blogToDelete.deleteOne()
    await user.save()

    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

blogsRouter.put('/:id', async (request, response, next) => {
  if (!request.params.id) {
    return response.status(400).end()
  }

  if (Object.keys(request.body).some((key) => !Object.prototype.hasOwnProperty.call(Blog.schema.paths, key))) {
    return response.status(400).end()
  }

  try {
    const toUpdateBlog = await Blog.findById(request.params.id)
    if (!toUpdateBlog) {
      response.status(404).end()
    } else {
      Object.assign(toUpdateBlog, request.body)
      const updatedBlog = await toUpdateBlog.save()
      const populatedUpdatedBlog = await updatedBlog.populate('user', { username: 1, name: 1 })
      response.status(200).json(populatedUpdatedBlog)
    }
  } catch (error) {
    next(error)
  }
})

module.exports = blogsRouter