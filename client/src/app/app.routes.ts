import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { ProjectList } from './features/projects/project-list/project-list';
import { Layout } from './shared/layout/layout';
import { ProjectDashboard } from './features/project-dashboard/project-dashboard';
import { ReleasePage } from './features/release-page/release-page';
import { BugCreatePage } from './features/bug-create-page/bug-create-page';
import { BugPage } from './features/bug-page/bug-page';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: '',
    component: Layout,
    children: [
      { path: 'projects', component: ProjectList },
      { path: 'projects/:id', component: ProjectDashboard },
      { path: 'projects/:id/bugs/new', component: BugCreatePage },
      { path: 'bugs/:id', component: BugPage },
      { path: 'releases/:id', component: ReleasePage },
    ],
  },
];
