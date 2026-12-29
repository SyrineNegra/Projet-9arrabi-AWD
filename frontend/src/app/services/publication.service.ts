import { Injectable } from '@angular/core';
import {ApiConfigService} from "./api-config.service";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Publication} from "../models/publication.model";

@Injectable({
  providedIn: 'root'
})
export class PublicationService {

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base()
{
  return `${this.api.apiBaseUrl}/publication`;
}

list(): Observable<Publication[]>
{
  return this.http.get<Publication[]>(this.base);
}

get(id:number): Observable<Publication>
{
  return this.http.get<Publication>(`${this.base}/${id}`);
}
create(payload: Publication): Observable<Publication>
{
  return this.http.post<Publication>(`${this.base}`, payload);
}

update(id:number, payload: Publication): Observable<Publication>
{
  return this.http.put<Publication>(`${this.base}/${id}`, payload);
}

delete(id:number): Observable<void>
{
  return this.http.delete<void>(`${this.base}/${id}`);
}
}
