import {ROUTES} from './access_control.route';
import {Users} from './users/users';
import {UsersItem} from './users/users-item/users-item';
import {Groups} from './groups/groups';
import {GroupsItem} from './groups/groups-item/groups-item';
import {ExternalUsers} from './external-users/external-users';
import {ExternalUsersItem} from './external-users/external-users-item/external-users-item';

describe('access_control ROUTES', () => {
  const componentOf = (path: string) => ROUTES.find(route => route.path === path)?.component;

  it('mapeia cada path para o componente da própria tela', () => {
    expect(componentOf('group')).toBe(Groups);
    expect(componentOf('group/:action')).toBe(GroupsItem);
    expect(componentOf('user')).toBe(Users);
    expect(componentOf('user/:action')).toBe(UsersItem);
    expect(componentOf('external-user')).toBe(ExternalUsers);
    expect(componentOf('external-user/:action')).toBe(ExternalUsersItem);
  });

  it('não expõe rotas de permissão (gerenciadas dentro de Grupos)', () => {
    expect(ROUTES.some(route => route.path?.startsWith('permission'))).toBeFalse();
  });
});
