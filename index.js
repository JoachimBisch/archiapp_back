var express = require('express'); //import de la bibliothèque Express
var app = express(); //instanciation d'une application Express

// Pour s'assurer que l'on peut faire des appels AJAX au serveur
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Middleware pour parser le JSON
app.use(express.json());

// Ici faut faire faire quelque chose à notre app...
// On va mettre les "routes"  == les requêtes HTTP acceptéés par notre application.

// État du micro-service: compteur
let cpt = 0;

// État du micro-service: messages
var allMsgs = [
  { msg: "Hello World", pseudo: "Ada", date: "2026-03-06T08:00:00Z" },
  { msg: "Blah Blah", pseudo: "Linus", date: "2026-03-06T08:15:00Z" },
  { msg: "I love cats", pseudo: "Grace", date: "2026-03-06T08:30:00Z" }
];

app.get("/", function(req, res) {
  res.send("Hello")
})

// Health check endpoint
app.get("/health", function(req, res) {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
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

// Phase 3: Micro-service de gestion de messages
// Route /msg/get/* - get un message par son numéro
app.get('/msg/get/*', function(req, res) {
  let numStr = req.url.substr(9); // 9 = longueur de "/msg/get/"
  let num = parseInt(numStr);
  
  // Vérifier que c'est un entier valide
  if (isNaN(num) || num < 0 || num >= allMsgs.length) {
    res.json({"code": 0});
  } else {
    res.json({"code": 1, "message": allMsgs[num]});
  }
});

// Route /msg/nber - get le nombre de messages
app.get('/msg/nber', function(req, res) {
  res.json(allMsgs.length);
});

// Route /msg/getAll - get tous les messages
app.get('/msg/getAll', function(req, res) {
  res.json(allMsgs);
});

// Route /msg/post/* - poster un nouveau message
// Supports both GET (for backward compatibility) and POST (for new AJAX submissions)
app.get('/msg/post/*', function(req, res) {
  let msg = req.url.substr(10); // 10 = longueur de "/msg/post/"
  msg = unescape(msg); // Décoder les caractères échappés
  allMsgs.push({
    msg: msg,
    pseudo: "Anonyme",
    date: new Date().toISOString()
  });
  res.json({"index": allMsgs.length - 1});
});

// Support POST requests with JSON body
app.post('/msg/post', function(req, res) {
  const { msg, pseudo } = req.body;
  
  // Validation basique
  if (!msg || typeof msg !== 'string' || msg.trim() === '') {
    return res.status(400).json({"code": -1, "error": "Message text is required"});
  }
  
  const pseudoValue = (pseudo && typeof pseudo === 'string' && pseudo.trim() !== '') ? pseudo.trim() : "Anonyme";
  
  allMsgs.push({
    msg: msg.trim(),
    pseudo: pseudoValue,
    date: new Date().toISOString()
  });
  
  res.json({"code": 1, "index": allMsgs.length - 1, "message": allMsgs[allMsgs.length - 1]});
});

// Route /msg/del/* - effacer un message
app.get('/msg/del/*', function(req, res) {
  let numStr = req.url.substr(9); // 9 = longueur de "/msg/del/"
  let num = parseInt(numStr);
  
  // Vérifier que c'est un entier valide
  if (isNaN(num) || num < 0 || num >= allMsgs.length) {
    res.json({"code": 0});
  } else {
    allMsgs.splice(num, 1);
    res.json({"code": 1});
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log("App listening on port " + port + "...");
});

