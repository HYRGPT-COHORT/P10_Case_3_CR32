import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '../models/user';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private API= "/api/users";

  constructor(private http: HttpClient) { }
    signup(user:User):Observable<User>{
      return this.http.post<User>(`${this.API}/signup`, user);
    }
    login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.API}/login`, { email, password });
    }
    getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.API}`
    );
  }

    
  }

