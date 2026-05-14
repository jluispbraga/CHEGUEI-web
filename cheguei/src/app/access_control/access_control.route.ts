import {Users} from './users/users';
import {Routes} from '@angular/router';
import {UsersItem} from './users/users-item/users-item';
import {Groups} from './groups/groups';
import {GroupsItem} from './groups/groups-item/groups-item';
import {ExternalUsers} from './external-users/external-users';
import {ExternalUsersItem} from './external-users/external-users-item/external-users-item';

export const ROUTES: Routes = [
  {path: "group", component: Groups},
  {path: "group/:action", component: GroupsItem},
  {path: "user", component: Users},
  {path: "user/:action", component: UsersItem},
  {path: "external-user", component: ExternalUsers},
  {path: "external-user/:action", component: ExternalUsersItem},
  {path: "permission", component: Users},
  {path: "permission/:action", component: UsersItem},
];
