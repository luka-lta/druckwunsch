import { describe, expect, it } from 'vitest';
import type { PrintRequestResponse } from '../../shared/api';
import { searchRequests } from './searchRequests';

function request(id: number, fields: Partial<PrintRequestResponse>): PrintRequestResponse {
  return {
    id,
    title: 'Benchy',
    requesterName: 'Anna',
    colors: [''],
    note: '',
    ...fields,
  } as PrintRequestResponse;
}

const REQUESTS = [
  request(1, { title: 'Kabelhalter', requesterName: 'Jörg', colors: ['Schwarz'] }),
  request(2, { title: 'Vase Spiral', requesterName: 'Anna', colors: ['Weiß'], note: 'Für Oma' }),
  request(3, { title: 'Schlüsselbrett', requesterName: 'Anna', colors: ['Schwarz'] }),
];

describe('searchRequests', () => {
  it.each([
    ['empty query', ''],
    ['whitespace only', '   '],
  ])('shouldReturnAllRequestsFor %s', (_case, query) => {
    expect(searchRequests(REQUESTS, query)).toHaveLength(REQUESTS.length);
  });

  it.each([
    ['title', 'kabel', [1]],
    ['requester', 'anna', [2, 3]],
    ['color', 'schwarz', [1, 3]],
    ['note', 'oma', [2]],
    ['umlaut without accent', 'jorg', [1]],
    ['umlaut with accent', 'Jörg', [1]],
    ['upper case', 'VASE', [2]],
    ['multiple terms across fields', 'anna schwarz', [3]],
    ['no match', 'drache', []],
  ])('shouldMatchBy %s', (_case, query, expectedIds) => {
    const result = searchRequests(REQUESTS, query);

    expect(result.map((match) => match.id)).toEqual(expectedIds);
  });
});
