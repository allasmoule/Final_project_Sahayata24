const PANELS: Record<string, { route: string; label: string }> = {
    admin: { route: 'admin', label: 'Admin Panel' },
    advocate: { route: 'advocate-dashboard', label: 'Advocate Panel' },
    user: { route: 'user-dashboard', label: 'User Panel' },
    student: { route: 'student-dashboard', label: 'My Courses' },
};

/** The dashboard that belongs to a role, if it has one. */
export const getPanel = (role?: string) => (role ? PANELS[role] : undefined);
