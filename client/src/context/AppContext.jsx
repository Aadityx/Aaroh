import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { useLocalStorage } from '../hooks/useLocalStorage';

import {
    getPosts,
    updatePost as updatePostAPI,
    deletePost as deletePostAPI,
} from '../services/api';

const Ctx = createContext(null);

export function AppProvider({ children }) {
    const [theme, setTheme] = useLocalStorage('aaroh-theme', 'aurora');

    const [posts, setPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(true);
    const [postsError, setPostsError] = useState('');

    const [profile, setProfile] = useLocalStorage('aaroh-profile', {
        name: 'Aditya',
        headline: 'Member, Lumivision',
        tone: 'Professional',
        length: 'Medium',
        hashtags: true,
        emoji: false,
    });

    // Fetch posts from MongoDB
const refreshPosts = useCallback(async () => {
    setPostsLoading(true);
    setPostsError('');

    try {
        const data = await getPosts();
        setPosts(data);
    } catch (error) {
        setPostsError(error.message || 'Failed to load posts');
    } finally {
        setPostsLoading(false);
    }
}, []);

useEffect(() => {
    const controller = new AbortController();

    getPosts(controller.signal)
        .then(data => {
            if (!controller.signal.aborted) {
                setPosts(data);
                setPostsError('');
            }
        })
        .catch(error => {
            if (!controller.signal.aborted) {
                setPostsError(error.message || 'Failed to load posts');
            }
        })
        .finally(() => {
            if (!controller.signal.aborted) {
                setPostsLoading(false);
            }
        });

    return () => controller.abort();
}, []);

    // Update existing MongoDB post
    const updatePost = useCallback(async (id, patch) => {
        const response = await updatePostAPI(id, {
    title: patch.title,
    content: patch.content,
    status: patch.status,
});

const updated = response.data;

        setPosts(current =>
            current.map(post =>
                post._id === id ? updated : post
            )
        );

        return updated;
    }, []);

    // Delete MongoDB post
    const removePost = useCallback(async (id) => {
        await deletePostAPI(id);

        setPosts(current =>
            current.filter(post => post._id !== id)
        );
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const value = useMemo(() => ({
        theme,
        setTheme,
        posts,
        postsLoading,
        postsError,
        refreshPosts,
        updatePost,
        removePost,
        profile,
        setProfile,
    }), [
        theme,
        setTheme,
        posts,
        postsLoading,
        postsError,
        refreshPosts,
        updatePost,
        removePost,
        profile,
        setProfile,
    ]);

    return (
        <Ctx.Provider value={value}>
            {children}
        </Ctx.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(Ctx);
