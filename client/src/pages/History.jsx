
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Search, Pencil, Trash2, X } from 'lucide-react'
import { container, item } from '../motion'
import { PageHeader } from '../components/ui'
import { useApp } from '../context/AppContext'

function formatDate(value) {
    if (!value) return 'Date unavailable'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
        ? 'Date unavailable'
        : date.toLocaleString()
}

export default function History({ initial = 'all' }) {
    const {
        posts,
        postsLoading,
        postsError,
        updatePost,
        removePost,
    } = useApp()

    const [q, setQ] = useState('')
    const [filter, setFilter] = useState(initial)
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(null)
    const [actionError, setActionError] = useState('')

    const filters = ['all', 'draft', 'approved', 'published', 'failed']

    const list = posts.filter(p => {
        const matchesFilter = filter === 'all' || p.status === filter
        const searchText = `${p.title || ''} ${p.content || ''}`.toLowerCase()

        return matchesFilter && searchText.includes(q.toLowerCase())
    })

    const handleSave = async () => {
        if (!editing?.content?.trim()) {
            setActionError('Post content cannot be empty.')
            return
        }

        setSaving(true)
        setActionError('')

        try {
            await updatePost(editing._id, {
                title: editing.title || '',
                content: editing.content,
                status: editing.status,
            })

            setEditing(null)
        } catch (error) {
            setActionError(error.message || 'Failed to update post.')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id) => {
        setDeleting(id)
        setActionError('')

        try {
            await removePost(id)
        } catch (error) {
            setActionError(error.message || 'Failed to delete post.')
        } finally {
            setDeleting(null)
        }
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="pb-24 md:pb-0"
        >
            <PageHeader
                title={initial === 'draft' ? 'Saved drafts' : 'Post history'}
                sub="Search, edit and manage everything you've generated."
            />

            <motion.div variants={item} className="mb-5 flex flex-wrap gap-3">
                <div className="relative min-w-56 flex-1">
                    <Search size={16} className="muted absolute left-3 top-3.5" />

                    <input
                        className="field !pl-9"
                        placeholder="Search posts"
                        value={q}
                        onChange={e => setQ(e.target.value)}
                    />
                </div>

                {filters.map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className="btn capitalize"
                        style={filter === f ? {
                            background: 'var(--surface-2)',
                            borderColor: 'var(--accent)',
                        } : undefined}
                    >
                        {f}
                    </button>
                ))}
            </motion.div>

            {actionError && (
                <p className="mb-3 text-sm text-red-400" role="alert">
                    {actionError}
                </p>
            )}

            <div className="space-y-3">
                {postsLoading ? (
                    <p className="muted glass p-8 text-center text-sm">
                        Loading posts...
                    </p>
                ) : postsError ? (
                    <p className="muted glass p-8 text-center text-sm">
                        {postsError}
                    </p>
                ) : (
                    <>
                        <AnimatePresence>
                            {list.map(p => (
                                <motion.article
                                    key={p._id}
                                    layout
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                    whileHover={{ y: -2 }}
                                    className="glass flex gap-4 p-5"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="muted mb-1 text-xs capitalize">
                                            {p.status || 'unknown'} · {formatDate(p.createdAt)}
                                        </p>

                                        <h3 className="mb-2 text-sm font-semibold">
                                            {p.title?.trim() || 'Untitled post'}
                                        </h3>

                                        <p className="line-clamp-3 whitespace-pre-line text-sm">
                                            {p.content || 'No content available.'}
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <button
                                            className="btn !p-2"
                                            aria-label="Edit"
                                            onClick={() => {
                                                setActionError('')
                                                setEditing({
                                                    ...p,
                                                    title: p.title || '',
                                                    content: p.content || '',
                                                })
                                            }}
                                        >
                                            <Pencil size={15} />
                                        </button>

                                        <button
                                            className="btn !p-2"
                                            aria-label="Delete"
                                            disabled={deleting === p._id}
                                            onClick={() => handleDelete(p._id)}
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </motion.article>
                            ))}
                        </AnimatePresence>

                        {list.length === 0 && (
                            <p className="muted glass p-8 text-center text-sm">
                                No posts match.
                            </p>
                        )}
                    </>
                )}
            </div>

            <AnimatePresence>
                {editing && (
                    <motion.div
                        className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !saving && setEditing(null)}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            className="glass w-full max-w-xl !bg-[var(--bg)] p-5"
                            initial={{ scale: .95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: .95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="mb-3 flex justify-between">
                                <h2 className="display font-semibold">
                                    Edit post
                                </h2>

                                <button
                                    aria-label="Close"
                                    disabled={saving}
                                    onClick={() => setEditing(null)}
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <input
                                className="field mb-3"
                                placeholder="Post title"
                                value={editing.title}
                                onChange={e => setEditing({
                                    ...editing,
                                    title: e.target.value,
                                })}
                            />

                            <textarea
                                className="field"
                                rows={10}
                                value={editing.content}
                                onChange={e => setEditing({
                                    ...editing,
                                    content: e.target.value,
                                })}
                            />

                            {actionError && (
                                <p className="mt-2 text-sm text-red-400" role="alert">
                                    {actionError}
                                </p>
                            )}

                            <button
                                className="btn btn-primary mt-3"
                                disabled={saving}
                                onClick={handleSave}
                            >
                                {saving ? 'Saving...' : 'Save changes'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
