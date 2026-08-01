import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MaterialSharedModule } from '../material-shared-module';
import { UserService } from '../service/user-service';
import { MatchService } from '../service/match-service';
import { CommonModule } from '@angular/common';
import { MatchItem } from './MatchItem';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs';
import { MatSidenav } from '@angular/material/sidenav';

@Component({
  selector: 'app-lobby',
  imports: [
    MaterialSharedModule,
    CommonModule
  ],
  templateUrl: './lobby.html',
  styleUrl: './lobby.scss'
})

export class Lobby implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  nickname: string= 'Carregando...';

  matchList: MatchItem[] = [];
  
  isMobile$: Observable<boolean>;

  constructor(
    private router: Router,
    private userService: UserService,
    private matchService: MatchService,
    private breakpointObserver: BreakpointObserver
  ) {

    this.isMobile$ = this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.Tablet])
      .pipe(
        map(result => result.matches),
        shareReplay()
      );
   }

  ngOnInit(): void {
    this.nickname = this.userService.getNickname();
    this.loadMatchList();
  }


  loadMatchList() {
    this.matchService.getMatchList().subscribe({
        next: (data: MatchItem[]) => {
            this.matchList = data;
            
        },
        error: (err) => {
            console.error('Erro ao carregar partida:', err);
        }
    });
  }

  // Fecha a sidenav automaticamente quando o usuário clica em algo no menu (só no mobile)
  closeSidenavIfMobile(): void {
    this.isMobile$.subscribe(isMobile => {
      if (isMobile && this.sidenav) {
        this.sidenav.close();
      }
    }).unsubscribe(); // Unsubscribe imediato pra não vazar memória
  }

  goToMatchDetails(matchCode: string){
    this.router.navigate(['match', matchCode]);
  }

  createMatch() {
    this.router.navigate(['match/create']);
  }

  joinMatch() {
    this.router.navigate(['match/join']);
  }

  logout() {
    this.userService.cleanUpAuth();
    this.router.navigate(['users/login']);
  }

}
