import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { HomeComponent } from './home.component';
import { ProductoApi } from '../emprendimientos/services/producto-api';
import { CategoriaApi } from '../../core/services/categoria-api';
import { EventoApi } from '../../core/services/evento-api';
import { NoticiaApi } from '../../core/services/noticia-api';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: ProductoApi, useValue: { listDestacados: () => of([]) } },
        { provide: CategoriaApi, useValue: { list: () => of([]) } },
        { provide: EventoApi, useValue: { listProximos: () => of([]) } },
        { provide: NoticiaApi, useValue: { list: () => of([]) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
