export interface Promotion
{
  id?:number;
  titre:string;
  description:string;
  typeReduction:string;
  valeur:number;
  dateDebut:Date;
  dateFin:Date;
  statut:string;
}
