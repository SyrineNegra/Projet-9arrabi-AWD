import { Injectable } from '@angular/core';
import {ApiConfigService} from "./api-config.service";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Promotion} from "../models/promotion.model";

@Injectable({
  providedIn: 'root'
})
export class PromotionService {

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base()
{
  return `${this.api.apiBaseUrl}/api/promotions`;
}

list(): Observable<Promotion[]>
{
  return this.http.get<Promotion[]>(this.base);
}

get(id:number): Observable<Promotion>
{
  return this.http.get<Promotion>(`${this.base}/${id}`);
}
create(payload: Promotion): Observable<Promotion>
{
  return this.http.post<Promotion>(`${this.base}`, payload);
}

update(id:number, payload: Promotion): Observable<Promotion>
{
  return this.http.put<Promotion>(`${this.base}/${id}`, payload);
}

delete(id:number): Observable<void>
{
  return this.http.delete<void>(`${this.base}/${id}`);
}
}
