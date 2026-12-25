# drive/ licence

The files in `drive/` (drive times from each postcode sector to Birmingham city centre, Birmingham Airport and the
nearest motorway junction) are worked out from OpenStreetMap road data with the OSRM car profile, so they are a
derived database of OpenStreetMap: © OpenStreetMap contributors, made available under the
[Open Database Licence (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
See https://www.openstreetmap.org/copyright.

Postcode positions come from Ordnance Survey Code-Point Open: contains OS data © Crown copyright and database right,
Open Government Licence.

They are rebuilt every three months by `tools/drive/build.py` (`.github/workflows/drive-times.yml`).
