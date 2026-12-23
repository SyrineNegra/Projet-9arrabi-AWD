import { Injectable } from '@angular/core';
import {ApiConfigService} from "./api-config.service";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Evenement} from "../models/evenement.model";

@Injectable({
  providedIn: 'root'
})
export class EvenementService {

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base()
{
  return `${this.api.apiBaseUrl}/evenement`;
}

list(): Observable<Evenement[]>
{
  return this.http.get<Evenement[]>(this.base);
}

get(id:number): Observable<Evenement>
{
  return this.http.get<Evenement>(`${this.base}/${id}`);
}
create(payload: Evenement): Observable<Evenement>
{
  return this.http.post<Evenement>(`${this.base}`, payload);
}

update(id:number, payload: Evenement): Observable<Evenement>
{
  return this.http.put<Evenement>(`${this.base}/${id}`, payload);
}

delete(id:number): Observable<void>
{
  return this.http.delete<void>(`${this.base}/${id}`);
}
}
