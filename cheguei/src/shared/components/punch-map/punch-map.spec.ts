import {PunchMap} from './punch-map';
import {hasLocations} from '../../../models/punch-location';

describe('PunchMap', () => {
  it('lista só as marcações com local, na ordem do dia, com horário e link do mapa', () => {
    const map = new PunchMap();
    map.record = {
      check_in: '08:01:00', lunch_start: '12:00:00', check_out: '17:30:00',
      locations: {
        check_out: {latitude: -3.1, longitude: -60.02, accuracy: 15},
        check_in: {latitude: -3.11, longitude: -60.03},
      },
    };
    map.ngOnChanges();

    expect(map.points.map(p => [p.label, p.time])).toEqual([['Entrada', '08:01'], ['Saída', '17:30']]);
    expect(map.points[0].url).toBe('https://www.google.com/maps?q=-3.11,-60.03');
  });

  it('hasLocations distingue registro com e sem local', () => {
    expect(hasLocations({locations: {check_in: {latitude: 0, longitude: 0}}})).toBeTrue();
    expect(hasLocations({locations: {}})).toBeFalse();
    expect(hasLocations(null)).toBeFalse();
  });
});
