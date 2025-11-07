import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http'; // ← Nécessaire pour votre service HTTP
import { FormsModule } from '@angular/forms'; // ← Nécessaire pour ngModel

import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent // ← Déclare votre composant principal
  ],
  imports: [
    BrowserModule, // ← Obligatoire pour les apps web
    HttpClientModule, // ← Pour appeler votre API Flask
    FormsModule // ← Pour la liaison de données [(ngModel)]
  ],
  providers: [],
  bootstrap: [AppComponent] // ← Lance l'application avec AppComponent
})
export class AppModule { }