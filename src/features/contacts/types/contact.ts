export type Contact = {
    id: string ;
    nome: string ;
    cognome: string ;
    dataNascita: string ;
    luogoNascita: string ;
    email:string ;
    sesso:string ;
    tel:string ;
    cell:string ;
    dataOnomastico: string|null
};

export const contacts: Contact[] = [
     {
      "id": "663ddbe6ef7ad300fe2dae47",
      "nome": "Giuseppe",
      "cognome": "Scarcella",
      "dataNascita": "1983-08-22T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "scarcella.giuseppe@gmail.com",
      "sesso": "M",
      "tel": "",
      "cell": "3405032753",
      "dataOnomastico": "2027-03-19T00:00:00Z"
    },
    {
      "id": "66461f519d7fd05277eeeabf",
      "nome": "Francesca",
      "cognome": "Beninati",
      "dataNascita": "1984-07-20T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "frappoco@hotmail.it",
      "sesso": "",
      "tel": "",
      "cell": "3477685440",
      "dataOnomastico": null
    },
    {
      "id": "664625a29d7fd05277eeeac0",
      "nome": "Lorenzo",
      "cognome": "Scarcella",
      "dataNascita": "2019-11-12T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "664629fb9d7fd05277eeeac1",
      "nome": "Mattia",
      "cognome": "Scarcella",
      "dataNascita": "2024-06-14T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    }
]