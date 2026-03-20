var express = require('express'); //import de la bibliothèque Express
var app = express(); //instanciation d'une application Express

// Pour s'assurer que l'on peut faire des appels AJAX au serveur
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Ici faut faire faire quelque chose à notre app...
// On va mettre les "routes"  == les requêtes HTTP acceptéés par notre application.

// État du micro-service: compteur
let cpt = 0;

app.get("/", function(req, res) {
  res.send("Hello")
})

// Phase 1: Route /test/* - extraction de chemin
app.get('/test/*', function(req, res) {
  // req.url contient quelque chose comme "/test/blihblah"
  // On extrait la partie après "/test/"
  let texte = req.url.substr(6); // 6 = longueur de "/test/"
  res.json({"msg": texte});
});

// Phase 2: Micro-service compteur
// Route /cpt/query: lecture du compteur
app.get('/cpt/query', function(req, res) {
  res.json({"cpt": cpt});
});

// Route /cpt/inc: incrémentation du compteur
app.get('/cpt/inc', function(req, res) {
  // Récupérer le paramètre 'v' s'il existe
  let v = req.query.v;
  
  if (v === undefined) {
    // Pas de paramètre: incrémenter de 1
    cpt++;
    res.json({"code": 0});
  } else {
    // Paramètre présent: vérifier que c'est un entier
    if (v.match(/^\d+$/)) {
      // Valide: incrémenter de v
      cpt += parseInt(v);
      res.json({"code": 0});
    } else {
      // Invalide: ne pas modifier le compteur
      res.json({"code": -1});
    }
  }
});

app.listen(8080); //commence à accepter les requêtes
console.log("App listening on port 8080...");

