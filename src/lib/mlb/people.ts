import { mlbGet } from "./client";
import type { FullTeam, PeopleResponse, Person, TeamsResponse } from "./types";

const DAY_MS = 1000 * 60 * 60 * 12;

export async function getTeams(): Promise<FullTeam[]> {
  const data = await mlbGet<TeamsResponse>("/api/v1/teams?sportId=1", DAY_MS);
  return data.teams;
}

export async function getPeople(ids: number[]): Promise<Person[]> {
  if (ids.length === 0) return [];
  const unique = Array.from(new Set(ids));
  const data = await mlbGet<PeopleResponse>(`/api/v1/people?personIds=${unique.join(",")}`, DAY_MS);
  return data.people;
}

export async function getPerson(id: number): Promise<Person | undefined> {
  const people = await getPeople([id]);
  return people[0];
}
