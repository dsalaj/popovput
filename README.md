# Popov Put · Bosnaee

Igra uloga na bosanskom jeziku. Istraži Donji Lug i Lukavac, vrati izgubljeno
crkveno zvono i otkrij šta vreba u Mrkoj šumi. Igra se mišem, a svaki potez
traje tri sekunde.

Napredak se čuva u pregledniku. Lokalna i objavljena verzija ne dijele
sačuvanu igru.

## Lokalno pokretanje

Iz korijena repozitorija pokreni `python3 -m http.server 8173 --bind 127.0.0.1`
i otvori <http://127.0.0.1:8173/>. Nisu potrebni dodatni paketi ni kompilacija.

## GitHub Pages

1. Pošalji granu `main` na GitHub.
2. U repozitoriju otvori **Settings → Pages**.
3. Pod **Build and deployment → Source** odaberi **Deploy from a branch**.
4. Odaberi **main** i **/ (root)** pa klikni **Save**.

Nakon prve objave, poveznica na igru bit će dostupna u **Settings → Pages**.
GitHub automatski objavljuje naredne izmjene na grani `main`.
