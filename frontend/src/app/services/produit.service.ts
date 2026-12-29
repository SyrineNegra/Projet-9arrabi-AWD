import { Injectable } from '@angular/core';
import {ApiConfigService} from "./api-config.service";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Produit} from "../models/produit.model";

@Injectable({
  providedIn: 'root'
})
export class ProduitService {

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base()
{
  return `${this.api.apiBaseUrl}/api/produits`;
}

list(): Observable<Produit[]>
{
  return this.http.get<Produit[]>(this.base);
}

get(id:number): Observable<Produit>
{
  return this.http.get<Produit>(`${this.base}/${id}`);
}
create(payload: Produit): Observable<Produit>
{
  return this.http.post<Produit>(`${this.base}`, payload);
}

update(id:number, payload: Produit): Observable<Produit>
{
  return this.http.put<Produit>(`${this.base}/${id}`, payload);
}

delete(id:number): Observable<void>
{
  return this.http.delete<void>(`${this.base}/${id}`);
}
}
