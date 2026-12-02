import db from './db.js'

const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO public.volunteers (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING;
    `;

    await db.query(query, [userId, projectId]);
};

const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM public.volunteers 
        WHERE user_id = $1 AND project_id = $2
    `;
    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

const isVolunteering = async (userId, projectId) => {
    const query = `
        SELECT 1 FROM public.volunteers
        WHERE user_id = $1 AND project_id = $2
    `;
    const queryParams = [userId, projectId];
    const result = await db.query(query, queryParams);
    return result.rows.length > 0;
}

const getVolunteerProjectsByUserId = async (userId) => {
    const query = `
        SELECT p.project_id, p.title, p.date, p.location, o.name AS organization_name
        FROM public.volunteers v
        JOIN public.projects p ON v.project_id = p.project_id
        JOIN public.organizations o ON p.organization_id = o.organization_id
        WHERE v.user_id = $1
        ORDER BY p.date;
    `;

    const result = await db.query(query, [userId]);
    return result.rows;
};

export {
    addVolunteer,
    removeVolunteer,
    isVolunteering,
    getVolunteerProjectsByUserId
};

