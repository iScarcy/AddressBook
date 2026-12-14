import type { IUser } from "@/models/IUser"
import { useEffect, useState } from "react"

import { columns } from "./columns"
import { DataTable } from "./data-table"

async function getData(): Promise<IUser[]> {
  // Fetch data from your API here.

  return [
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
    },
    {
      "id": "66462afb9d7fd05277eeeac2",
      "nome": "Daniela",
      "cognome": "Beninati",
      "dataNascita": "1983-03-18T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66462deff2750d7d8d2753ed",
      "nome": "Lidia",
      "cognome": "Beninati",
      "dataNascita": "1981-04-21T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66462e5df2750d7d8d2753ee",
      "nome": "Anna",
      "cognome": "Muscolino",
      "dataNascita": "2012-08-24T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "664b0eb3b225cef60066fbde",
      "nome": "Simona",
      "cognome": "Laquidara",
      "dataNascita": "1982-05-20T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "pisolla@inwind.it",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6651d5219659352162ad87c5",
      "nome": "Letterio",
      "cognome": "Mangano",
      "dataNascita": "1944-05-27T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3345773221",
      "dataOnomastico": null
    },
    {
      "id": "6651d6b79659352162ad87c6",
      "nome": "Giacomo",
      "cognome": "Squadrito",
      "dataNascita": "1987-06-16T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": " ",
      "cell": "3497312214",
      "dataOnomastico": null
    },
    {
      "id": "6653ad82fe68906b5c7d497c",
      "nome": "Nunzio",
      "cognome": "Cassisi",
      "dataNascita": "1973-05-25T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6653ae37fe68906b5c7d497d",
      "nome": "Roberto",
      "cognome": "Sorte",
      "dataNascita": "1983-05-31T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "665647792f314195dc7e9455",
      "nome": "Giovanni",
      "cognome": "Galletta",
      "dataNascita": "1987-07-26T22:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3403930181",
      "dataOnomastico": null
    },
    {
      "id": "66564aa62f314195dc7e9456",
      "nome": "Frank",
      "cognome": "Battiato",
      "dataNascita": "1984-07-04T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3403901261",
      "dataOnomastico": null
    },
    {
      "id": "66564fbd2f314195dc7e9457",
      "nome": "Nonna Cettina",
      "cognome": "Mangano",
      "dataNascita": "1948-01-23T00:00:00Z",
      "luogoNascita": "",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "665651492f314195dc7e9458",
      "nome": "Caterina",
      "cognome": "Scarcella",
      "dataNascita": "1965-01-01T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66587f2b5c2f4224052b5dfa",
      "nome": "Ciccio",
      "cognome": "Urzì",
      "dataNascita": "1980-11-12T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6658f5b2454ee709512352ad",
      "nome": "Pippo",
      "cognome": "La Fauci",
      "dataNascita": "1942-04-05T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6658f5e9454ee709512352ae",
      "nome": "Rita",
      "cognome": "Narciso",
      "dataNascita": "1946-01-26T23:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6658f705454ee709512352af",
      "nome": "Davide",
      "cognome": "Farronato",
      "dataNascita": "1988-05-18T00:00:00Z",
      "luogoNascita": "Torino",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6658f748454ee709512352b0",
      "nome": "Alessandro",
      "cognome": "Magazzù",
      "dataNascita": "1984-04-20T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66608670dd73da5161449840",
      "nome": "Luca",
      "cognome": "Tucket",
      "dataNascita": "1974-02-02T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "666317bac92ac75aadcf189d",
      "nome": "Deiv",
      "cognome": "Pastore",
      "dataNascita": "1988-06-07T00:00:00Z",
      "luogoNascita": "Milano",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "666a1eb2856ba0b0a57dbded",
      "nome": "Francesca",
      "cognome": "Giardina",
      "dataNascita": "2024-06-12T22:17:56.129Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "667bbfe9224af72fee46a989",
      "nome": "Francesca",
      "cognome": "Crisafi",
      "dataNascita": "1983-06-25T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "667d1596775010c5b9e7608f",
      "nome": "Steo",
      "cognome": "Farronato",
      "dataNascita": "1985-06-26T00:00:00Z",
      "luogoNascita": "Torino",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "667d1660775010c5b9e76090",
      "nome": "Daria",
      "cognome": "Sorrenti",
      "dataNascita": "1987-06-26T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "668181fec42650f3d637ba49",
      "nome": "Luca",
      "cognome": "Mancuso",
      "dataNascita": "1967-06-30T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "668ec4d2ad0649c9b54c2ef7",
      "nome": "Smeralda",
      "cognome": "Galletta",
      "dataNascita": "2019-07-23T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "669fa24b8d79f0d52c54f780",
      "nome": "Angelo",
      "cognome": "Cosenza",
      "dataNascita": "1983-07-22T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66b4bf72fa21aa7fae39dd0d",
      "nome": "Salvatore",
      "cognome": "Alizio",
      "dataNascita": "1979-02-10T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3476550181",
      "dataOnomastico": null
    },
    {
      "id": "66d1829998479d4bb98b8a8b",
      "nome": "Benedetta",
      "cognome": "Urzì",
      "dataNascita": "2017-09-01T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66d185f098479d4bb98b8a8c",
      "nome": "Celeste",
      "cognome": "Boschetto",
      "dataNascita": "2018-08-30T00:00:00Z",
      "luogoNascita": "Verona",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "66d5e40b86076b08572d7708",
      "nome": "Alessio",
      "cognome": "Muscolino",
      "dataNascita": "2015-09-10T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67064e1bc05c87ad5e9c017b",
      "nome": "Andrea",
      "cognome": "Galletta",
      "dataNascita": "1993-11-02T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67067ad0c05c87ad5e9c017c",
      "nome": "David",
      "cognome": "Bonarrigo",
      "dataNascita": "1982-04-11T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67067e41c05c87ad5e9c017d",
      "nome": "Domenico",
      "cognome": "Scopelliti",
      "dataNascita": "1984-07-21T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "670680b8c05c87ad5e9c017e",
      "nome": "Gabriele",
      "cognome": "Muscolino",
      "dataNascita": "2017-02-19T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "679215268838e8fabf9de870",
      "nome": "Antonio",
      "cognome": "Muscolino",
      "dataNascita": "1979-01-23T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3886912971",
      "dataOnomastico": null
    },
    {
      "id": "679747d81d4f10cb1a1ec740",
      "nome": "Franco",
      "cognome": "Mondello",
      "dataNascita": "1963-01-27T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67a9b82d373b3f514bc005a9",
      "nome": "Grazia",
      "cognome": "Scarcella",
      "dataNascita": "1971-02-09T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "grazia.scarcella@gmail.com",
      "sesso": "F",
      "tel": "",
      "cell": "3711640604",
      "dataOnomastico": null
    },
    {
      "id": "67c069a7086687789a6873b1",
      "nome": "Elena",
      "cognome": "De Domenico",
      "dataNascita": "1982-02-27T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67e33bf46f29f94fdae807ce",
      "nome": "Giuseppe",
      "cognome": "Cannuli",
      "dataNascita": "1965-03-25T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "67e7fc872a08ecd23d1b7357",
      "nome": "Nonno Bruno",
      "cognome": "Beninati",
      "dataNascita": "1943-03-26T00:00:00Z",
      "luogoNascita": "",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6825e04f422b86d04c801269",
      "nome": "Federica",
      "cognome": "Mondello",
      "dataNascita": "2006-05-15T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "684bfb918a37028076056e30",
      "nome": "Antonio",
      "cognome": "Muscolino",
      "dataNascita": "1979-01-23T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "3886912971",
      "dataOnomastico": null
    },
    {
      "id": "6901409f5128b9e1a2973b80",
      "nome": "Simona",
      "cognome": "Laquidara",
      "dataNascita": "1982-05-21T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "691ba0ebf31712c9e9e9f19c",
      "nome": "Elisabeth",
      "cognome": "Agrillo",
      "dataNascita": "1984-07-13T00:00:00Z",
      "luogoNascita": "Messina ",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "697f4726b745f672f9ff830f",
      "nome": "Giuseppe",
      "cognome": "Mondello",
      "dataNascita": "1986-01-31T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6999d79c2f16d36e40b598e6",
      "nome": "Umberto",
      "cognome": "Emanuele",
      "dataNascita": "1980-02-21T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "69cb8b6d9168301aa392dee7",
      "nome": "Caterina",
      "cognome": "Mondello",
      "dataNascita": "1968-03-31T00:00:00Z",
      "luogoNascita": "Messina ",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "69dbab5c2355d7b4dd66ca8f",
      "nome": "Gabriella",
      "cognome": "Alessi",
      "dataNascita": "1985-04-12T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6a062acb910f6622635cb50d",
      "nome": "Antonio",
      "cognome": "Mondello",
      "dataNascita": "1958-05-14T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "M",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6a086c7e4a4b5ba668fe907b",
      "nome": "Adriana",
      "cognome": "De Salvo",
      "dataNascita": "1982-05-16T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    },
    {
      "id": "6a09cd2fdd23d1dca2c2eff3",
      "nome": "Rosetta",
      "cognome": "Corrieri",
      "dataNascita": "1952-05-17T00:00:00Z",
      "luogoNascita": "Messina",
      "email": "",
      "sesso": "F",
      "tel": "",
      "cell": "",
      "dataOnomastico": null
    }
  ] 
}

export default function UsersTable() {
  const [data, setData] = useState<IUser[]>([])

  useEffect(() => {
    getData().then(setData)
  }, [])

  return (
    <div className="container mx-auto py-10">
      <DataTable columns={columns} data={data} />
    </div>
  )
}