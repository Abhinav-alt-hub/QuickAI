import { clerkClient, getAuth } from '@clerk/express';

// Middleware to verify Clerk session and attach userId, plan, and free_usage
export const auth = async (req, res, next) => {
    try {
        const { userId, has } = getAuth(req);

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        const hasPremiumPlan = Boolean(has && has({ plan: 'premium' }));
        const user = await clerkClient.users.getUser(userId);

        if (!hasPremiumPlan && user.privateMetadata?.free_usage !== undefined) {
            req.free_usage = user.privateMetadata.free_usage;
        } else {
            if (!hasPremiumPlan) {
                await clerkClient.users.updateUserMetadata(userId, {
                    privateMetadata: {
                        free_usage: 0,
                    },
                });
            }
            req.free_usage = 0;
        }

        req.userId = userId;
        req.plan = hasPremiumPlan ? 'premium' : 'free';
        next();
    } catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
};
