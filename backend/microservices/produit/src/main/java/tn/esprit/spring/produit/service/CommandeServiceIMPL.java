package tn.esprit.spring.produit.service;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import tn.esprit.spring.produit.domain.Commande;
import tn.esprit.spring.produit.domain.Produit;
import tn.esprit.spring.produit.repository.CommandeRepository;
import tn.esprit.spring.produit.repository.ProduitRepository;

import java.util.List;

@Service
@AllArgsConstructor
public class CommandeServiceIMPL implements iCommandeService
{
    CommandeRepository commandeRepository;
    @Override
    public Commande ajouterCommande(Commande s) {
        return commandeRepository.save(s);
    }

    @Override
    public List<Commande> listerCommandes() {
        return (List<Commande>)commandeRepository.findAll();
    }

    @Override
    public Commande recupererCommande(Long id) {
        return commandeRepository.findById(id).orElse(null);
    }

    @Override
    public Commande modifierCommande(Commande p, Long id) {
        Commande commandeamodifier=commandeRepository.findById(id).orElse(null);
        commandeamodifier.setDate(p.getDate());
        commandeamodifier.setStatus(p.getStatus());
        commandeamodifier.setTotal(p.getTotal());
        commandeamodifier.setFraisLivraison(p.getFraisLivraison());
        return commandeRepository.save(commandeamodifier);
    }

    @Override
    public void supprimerCommande(Long id)
    {
        commandeRepository.deleteById(id);

    }
}
