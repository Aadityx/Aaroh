
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Wand2, Eraser, Loader2 } from 'lucide-react'
import { container, item } from '../motion'
import { PageHeader } from '../components/ui'
import ImageUploader from '../components/ImageUploader'
import PostPreview from '../components/PostPreview'
import { generatePost, saveDraft } from '../services/api'
import { useApp } from '../context/AppContext'
import { savePostImages } from '../services/imageStorage'

export default function CreatePost() {
    const {
        profile,
        updatePost: updatePostInContext
    } = useApp()

    const [report, setReport] = useState('')
    const [context, setContext] = useState('')
    const [images, setImages] = useState([])
    const [result, setResult] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [showPreview, setShowPreview] = useState(false)
    const [generatedPost, setGeneratedPost] = useState(null)
    const [saving, setSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState('')
    const [publishing, setPublishing] = useState(false)
    const [publishMessage, setPublishMessage] = useState('')

    // Generate LinkedIn post
    const run = async () => {
        if (report.trim().length < 20) return

        setLoading(true)
        setShowPreview(true)
        setError('')
        setPublishMessage('')

        try {
            const post = await generatePost({
                report,
                context,
                profile,
            })

            setResult(post.content)
            setGeneratedPost(post)

        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Save post as draft
    const handleSave = async () => {
        if (!generatedPost?._id || !result.trim()) return

        setSaving(true)
        setSaveMessage('')

        try {
            const updatedPost = await saveDraft(generatedPost._id, {
                title: generatedPost.title,
                content: result,
            })

            const imageFiles = images
                .filter(image => image.file)
                .map(image => image.file)

            await savePostImages(generatedPost._id, imageFiles)

            setGeneratedPost(updatedPost)
            setSaveMessage('Draft and images saved successfully!')

        } catch (err) {
            setSaveMessage(err.message || 'Failed to save draft.')
        } finally {
            setSaving(false)
        }
    }

    // Publish post
    const handlePublish = async () => {
        if (!generatedPost?._id || !result.trim()) return

        setPublishing(true)
        setPublishMessage('')

        try {
            // Preserve original image files in IndexedDB.
            const imageFiles = images
                .filter(image => image.file)
                .map(image => image.file)

            await savePostImages(generatedPost._id, imageFiles)

            // Update MongoDB and shared application state.
            const updatedPost = await updatePostInContext(
                generatedPost._id,
                {
                    title: generatedPost.title,
                    content: result,
                    status: 'published',
                }
            )

            setGeneratedPost(updatedPost)
            setPublishMessage('Post published successfully!')

        } catch (err) {
            setPublishMessage(
                err.message || 'Failed to publish post. Please try again.'
            )
        } finally {
            setPublishing(false)
        }
    }

    // Reset form
    const reset = () => {
        setReport('')
        setContext('')
        setImages([])
        setResult('')
        setGeneratedPost(null)
        setShowPreview(false)
        setError('')
        setSaveMessage('')
        setPublishMessage('')
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="pb-24 md:pb-0"
        >
            <PageHeader
                title="Create post"
                sub="Describe what you did, add photos, and Aaroh drafts the post."
            />

            <div className="grid gap-5 xl:grid-cols-2">

                <motion.div variants={item} className="space-y-4">

                    <div className="glass p-5">
                        <textarea
                            className="field"
                            rows={9}
                            value={report}
                            onChange={e =>
                                setReport(e.target.value.slice(0, 3000))
                            }
                            placeholder="What happened? Describe the event, project or experience, what you did and what you learned…"
                        />

                        <p className="muted mt-1 text-right text-xs">
                            {report.length} / 3000
                        </p>

                        <input
                            className="field mt-3"
                            value={context}
                            onChange={e => setContext(e.target.value)}
                            placeholder="Optional instructions (e.g. mention my team, keep it short)"
                        />
                    </div>

                    <div className="glass p-5">
                        <ImageUploader
                            images={images}
                            setImages={setImages}
                        />
                    </div>

                    <div className="flex gap-3">

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: .97 }}
                            className="btn btn-primary"
                            disabled={
                                loading ||
                                saving ||
                                publishing ||
                                report.trim().length < 20
                            }
                            onClick={run}
                        >
                            {loading
                                ? <Loader2 size={16} className="animate-spin" />
                                : <Wand2 size={16} />
                            }

                            {loading
                                ? 'Writing…'
                                : 'Generate LinkedIn post'
                            }
                        </motion.button>

                        <button
                            className="btn"
                            onClick={reset}
                            disabled={saving || publishing}
                        >
                            <Eraser size={16} />
                            Clear
                        </button>

                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm"
                            style={{ color: '#f87171' }}
                        >
                            {error}
                        </p>
                    )}

                </motion.div>

                <motion.div variants={item}>
                    <AnimatePresence mode="wait">

                        {showPreview ? (

                            <motion.div
                                key="p"
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                            >

                                <PostPreview
                                    text={result}
                                    setText={setResult}
                                    images={images}
                                    loading={loading}
                                    saving={saving}
                                    publishing={publishing}
                                    onRegenerate={run}
                                    onSave={handleSave}
                                    onPublish={handlePublish}
                                />

                                {saveMessage && (
                                    <p
                                        className="mt-3 text-sm"
                                        role="status"
                                    >
                                        {saveMessage}
                                    </p>
                                )}

                                {publishMessage && (
                                    <p
                                        className="mt-3 text-sm"
                                        role="status"
                                        style={{
                                            color: publishMessage.includes('successfully')
                                                ? '#4ade80'
                                                : '#f87171'
                                        }}
                                    >
                                        {publishMessage}
                                    </p>
                                )}

                            </motion.div>

                        ) : (

                            <motion.div
                                key="e"
                                exit={{ opacity: 0 }}
                                className="glass muted grid min-h-72 place-items-center p-8 text-center text-sm"
                            >
                                Your post preview will appear here.
                            </motion.div>

                        )}

                    </AnimatePresence>
                </motion.div>

            </div>
        </motion.div>
    )
}
