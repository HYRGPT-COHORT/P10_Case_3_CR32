import { Routes } from '@angular/router';
import { SignupComponent } from './components/signup/signup.component';
import { LoginComponent } from './components/login/login.component';
import { OwnerDashboardComponent } from './components/owner-dashboard/owner-dashboard.component';
import { GuardGuard } from './services/guard.guard';
import { AssigneeDashboardComponent } from './components/assignee-dashboard/assignee-dashboard.component';
import { IssueDetailsComponent } from './components/owner-dashboard/issue-details/issue-details.component';
import { AssigneeIssueDetailsComponent } from './components/assignee-dashboard/assignee-issue-details/assignee-issue-details.component';

export const routes: Routes = [
    {path: '', redirectTo: 'login', pathMatch: 'full'},
     {path:'login',component:LoginComponent},
    {path: 'signup', component: SignupComponent},
    {path:'owner-dashboard',component:OwnerDashboardComponent,canActivate:[GuardGuard]},
    {path: 'assignee-dashboard',component:AssigneeDashboardComponent, canActivate:[GuardGuard]},
    { path: 'assignee-issue-details/:id', component: AssigneeIssueDetailsComponent,canActivate:[GuardGuard] },
];
