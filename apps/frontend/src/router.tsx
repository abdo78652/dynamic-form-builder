import { createBrowserRouter } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { HomeRedirect } from './pages/HomeRedirect';
import { Placeholder } from './pages/Placeholder';
import { UsersPage } from './pages/users/UsersPage';
import { FillFormPage } from './pages/FillFormPage';
import { AvailableFormsPage } from './pages/AvailableFormsPage';
import { BuilderPage } from './pages/builder/BuilderPage';
import { FormsListPage } from './pages/forms/FormsListPage';
import { SubmissionsPage } from './pages/submissions/SubmissionsPage';
import { MySubmissionsPage } from './pages/MySubmissionsPage';

export const router = createBrowserRouter([
    { path: '/login', element: <LoginPage /> },

    {
        element: <RequireAuth />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    { index: true, element: <HomeRedirect /> },
                    { path: 'available', element: <AvailableFormsPage /> },
                    { path: 'fill/:formId', element: <FillFormPage /> },
                    { path: 'my-submissions', element: <MySubmissionsPage /> },

                    {
                        element: <RequireAuth roles={['admin', 'designer']} />,
                        children: [
                            {
                                path: 'dashboard',
                                lazy: async () => ({ Component: (await import('./pages/DashboardPage')).DashboardPage }),
                            },
                            { path: 'forms', element: <FormsListPage /> },
                            {
                                path: 'forms/:formId/edit',
                                lazy: async () => ({ Component: (await import('./pages/builder/BuilderPage')).BuilderPage }),
                            },
                            { path: 'submissions', element: <SubmissionsPage /> },
                        ],
                    },

                    {
                        element: <RequireAuth roles={['admin']} />,
                        children: [
                            { path: 'users', element: <UsersPage /> },
                        ],
                    },
                ],
            },
        ],
    },

    { path: '*', element: <Placeholder title="Page not found" /> },
]);