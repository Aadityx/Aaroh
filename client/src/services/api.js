
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Common API request handler
async function request(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    });

    const data = await res.json();

    if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

// AI Post Generation
export async function generatePost({ report, context, profile }) {
    const data = await request('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
            topic: report,
            platform: 'LinkedIn',
            tone: profile.tone || 'Professional',
            instructions: [
                context,
                `Preferred length: ${profile.length || 'Medium'}`,
                profile.hashtags ? 'Include hashtags' : 'Do not include hashtags',
                profile.emoji ? 'Emojis are allowed' : 'Avoid emojis',
            ].filter(Boolean).join('. '),
        }),
    });

    return data.post;
}

// Retrieve all posts
export async function getPosts(signal) {
    const data = await request('/api/posts', { signal });
    return data.data;
}


// Create a post
export async function createPost(post) {
    return request('/api/posts', {
        method: 'POST',
        body: JSON.stringify(post),
    });
}

// Update a post
export async function updatePost(id, post) {
    return request(`/api/posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(post),
    });
}

// Save a draft
export async function saveDraft(id, post) {
    const data = await request(`/api/posts/${id}/draft`, {
        method: 'PATCH',
        body: JSON.stringify({
            title: post.title,
            content: post.content,
        }),
    });

    return data.data;
}

// Delete a post
export async function deletePost(id) {
    return request(`/api/posts/${id}`, {
        method: 'DELETE',
    });
}
