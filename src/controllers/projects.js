import { getAllProjects } from '../models/projects.js';
import { getUpcomingProjects, getProjectDetails, createProject } from '../models/projects.js';
import { getCategoriesByProjectId } from '../models/categories.js';
import { getAllOrganizations } from '../models/organizations.js';
import { body, validationResult } from 'express-validator';
import { updateProject } from '../models/projects.js';
import { isVolunteering } from '../models/volunteers.js';


const projectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required')
        .isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('location')
        .trim()
        .notEmpty().withMessage('Location is required')
        .isLength({ max: 200 }).withMessage('Location must be less than 200 characters'),
    body('date')
        .notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date format'),
    body('organizationId')
        .notEmpty().withMessage('Organization is required')
        .isInt().withMessage('Organization must be a valid integer')
];



const NUMBER_OF_UPCOMING_PROJECTS = 5;

const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, projects });
};

const showProjectDetailsPage = async (req, res, next) => {
    const projectId = req.params.id;
    const project = await getProjectDetails(projectId);

    if (!project) {
        const err = new Error('Project not found');
        err.status = 404;
        return next(err);
    }

    const categories = await getCategoriesByProjectId(projectId);

    const title = project.title;
    const user = req.session && req.session.user;
    const isVolunteer = user ? await isVolunteering(user.user_id, projectId) : false;

    res.render('project', { title, project, categories, isVolunteer });
};

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
};

const processNewProjectForm = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        const newProjectId = await createProject(title, description, location, date, organizationId);
        
        req.flash('success', 'New project created successfully!');
        res.redirect(`/project/${newProjectId}`);

    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'Failed to create new project. Please try again.');
        res.redirect('/new-project');
    }

}

const showEditProjectForm = async (req, res, next) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();
    const title = 'Edit Service Project';

    res.render('edit-project', { title, projectDetails, organizations });


};

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
  

    const errors = validationResult(req);
    if (!errors.isEmpty())
    
    {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/project/${projectId}/edit`);

    }


    const { title, description, location, date } = req.body;

    await updateProject(projectId, title, description, location, date);

    req.flash('success', 'Project updated successfully!');
    res.redirect(`/project/${projectId}`);

}

export { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, showEditProjectForm, processEditProjectForm, projectValidation };
