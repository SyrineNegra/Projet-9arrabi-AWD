export interface Produit
{
  id?:number;
  nom:string;
  description:string;
  prix:number;
  stock:number;
  categorie:string;
  localisationId?: number;
  latitude?: number;
  longitude?: number;
  adresse?: string;
}
