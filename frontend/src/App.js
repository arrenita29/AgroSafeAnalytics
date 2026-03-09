import React, { useEffect, useState } from "react";
import axios from "axios";
import {
BarChart,
Bar,
XAxis,
YAxis,
Tooltip,
CartesianGrid,
PieChart,
Pie,
Cell,
ReferenceLine
} from "recharts";

function App() {

const [livestock, setLivestock] = useState([]);
const [antibiotics, setAntibiotics] = useState([]);
const [mrl, setMrl] = useState([]);
const [violations, setViolations] = useState([]);

const [showAnimals, setShowAnimals] = useState(false);
const [showTreatments, setShowTreatments] = useState(false);
const [showMRL, setShowMRL] = useState(false);
const [showViolations, setShowViolations] = useState(false);

const [animalLimit, setAnimalLimit] = useState(15);
const [treatmentLimit, setTreatmentLimit] = useState(15);
const [mrlLimit, setMrlLimit] = useState(15);
const [violationLimit, setViolationLimit] = useState(15);

const [drug, setDrug] = useState("");
const [residue, setResidue] = useState("");
const [result, setResult] = useState(null);
const [treatmentDate, setTreatmentDate] = useState(null);
const [species, setSpecies] = useState("");

useEffect(() => {

axios.get("http://127.0.0.1:5000/livestock")
.then(res => setLivestock(res.data.livestock));

axios.get("http://127.0.0.1:5000/antibiotics")
.then(res => setAntibiotics(res.data.antibiotics));

axios.get("http://127.0.0.1:5000/mrl")
.then(res => setMrl(res.data.mrl_tests));

axios.get("http://127.0.0.1:5000/violations")
.then(res => setViolations(res.data.violations));

}, []);

const checkSafety = () => {

  axios.post("http://127.0.0.1:5000/check-safety", {
  drug_name: drug,
  residue: residue,
  treatment_date: treatmentDate,
  species: species
})
.then(res => setResult(res.data))
  .catch(err => console.log(err));

};


/* Livestock chart */

const speciesCount = {};
livestock.forEach(a=>{
speciesCount[a.species]=(speciesCount[a.species]||0)+1;
});

const speciesData = Object.keys(speciesCount).map(key=>({
name:key,
value:speciesCount[key]
}));


/* Antibiotic chart */

const drugCount = {};
antibiotics.forEach(a=>{
drugCount[a.drug_class]=(drugCount[a.drug_class]||0)+1;
});

const drugData = Object.keys(drugCount).map(key=>({
name:key,
count:drugCount[key]
}));


/* Residue chart */

const drugResidue = {};

mrl.forEach(test=>{
if(!drugResidue[test.drug_name]){
drugResidue[test.drug_name]=[];
}
drugResidue[test.drug_name].push(test.residue_ppm);
});

const residueData = Object.keys(drugResidue).map(drug=>{

const avg =
drugResidue[drug].reduce((a,b)=>a+b,0)/
drugResidue[drug].length;

return{
drug:drug,
residue:Number(avg.toFixed(3))
};

});

const MRL_LIMIT = 3;



return(

<div className="app-container">

<h1 className="dashboard-title">
AgroSafe Analytics Dashboard
</h1>


{/* KPI CARDS */}


<div className="kpi-container">

<div
className={`kpi-card ${showAnimals ? "active-card" : ""}`}
onClick={()=>{
setShowAnimals(!showAnimals)
setShowTreatments(false)
setShowMRL(false)
setShowViolations(false)
}}
>
<h3>Total Animals</h3>
<h2>{livestock.length}</h2>
</div>

<div
className={`kpi-card ${showTreatments ? "active-card" : ""}`}
onClick={()=>{
setShowTreatments(!showTreatments)
setShowAnimals(false)
setShowMRL(false)
setShowViolations(false)
}}
>
<h3>Total Treatments</h3>
<h2>{antibiotics.length}</h2>
</div>

<div
className={`kpi-card ${showMRL ? "active-card" : ""}`}
onClick={()=>{
setShowMRL(!showMRL)
setShowAnimals(false)
setShowTreatments(false)
setShowViolations(false)
}}
>
<h3>MRL Tests</h3>
<h2>{mrl.length}</h2>
</div>

<div
className={`kpi-card ${showViolations ? "active-card" : ""}`}
onClick={()=>{
setShowViolations(!showViolations)
setShowAnimals(false)
setShowTreatments(false)
setShowMRL(false)
}}
>
<h3>Violations</h3>
<h2>{violations.length}</h2>
</div>



</div>


{/* ANIMAL TABLE */}

{showAnimals && (

<div className="data-box">

<h2>Animal List</h2>

<table>

<thead>
<tr>
<th>ID</th>
<th>Species</th>
<th>Age</th>
<th>Farm</th>
</tr>
</thead>

<tbody>

{livestock.slice(0,animalLimit).map((animal,index)=>(
<tr key={index}>
<td>{animal.animal_id}</td>
<td>{animal.species}</td>
<td>{animal.age}</td>
<td>{animal.farm_id}</td>
</tr>
))}

</tbody>

</table>

{animalLimit < livestock.length && (
<button onClick={()=>setAnimalLimit(prev=>prev+5)}>
Add More
</button>
)}

</div>

)}



{/* TREATMENT TABLE */}

{showTreatments && (

<div className="data-box">

<h2>Treatment Records</h2>

<table>

<thead>
<tr>
<th>Livestock</th>
<th>Drug</th>
<th>Class</th>
<th>Dosage</th>
</tr>
</thead>

<tbody>

{antibiotics.slice(0,treatmentLimit).map((a,index)=>(
<tr key={index}>
<td>{a.livestock_id}</td>
<td>{a.drug_name}</td>
<td>{a.drug_class}</td>
<td>{a.dosage_mg}</td>
</tr>
))}

</tbody>

</table>

{treatmentLimit < antibiotics.length && (
<button onClick={()=>setTreatmentLimit(prev=>prev+5)}>
Add More
</button>
)}

</div>

)}



{/* MRL TABLE */}

{showMRL && (

<div className="data-box">

<h2>MRL Test Results</h2>

<table>

<thead>
<tr>
<th>Livestock</th>
<th>Drug</th>
<th>Residue</th>
<th>Status</th>
</tr>
</thead>

<tbody>

{mrl.slice(0,mrlLimit).map((m,index)=>(
<tr key={index}>
<td>{m.livestock_id}</td>
<td>{m.drug_name}</td>
<td>{m.residue_ppm}</td>
<td>{m.status}</td>
</tr>
))}

</tbody>

</table>

{mrlLimit < mrl.length && (
<button onClick={()=>setMrlLimit(prev=>prev+5)}>
Add More
</button>
)}

</div>

)}



{/* VIOLATION TABLE */}

{showViolations && (

<div className="data-box">

<h2>Violation Records</h2>

<table>

<thead>
<tr>
<th>Livestock</th>
<th>Drug</th>
<th>Residue</th>
<th>Limit</th>
</tr>
</thead>

<tbody>

{violations.slice(0,violationLimit).map((v,index)=>(
<tr key={index}>
<td>{v.livestock_id}</td>
<td>{v.drug_name}</td>
<td>{v.residue_ppm}</td>
<td>{v.mrl_limit_ppm}</td>
</tr>
))}

</tbody>

</table>

{violationLimit < violations.length && (
<button onClick={()=>setViolationLimit(prev=>prev+5)}>
Add More
</button>
)}

</div>

)}



{/* CHARTS */}

<div className="chart-section">

<div className="chart-box">

<h3>Livestock Distribution</h3>

<PieChart width={300} height={300}>

<Pie
data={speciesData}
dataKey="value"
nameKey="name"
outerRadius={120}
label
>

{speciesData.map((entry,index)=>(
<Cell key={index} fill={["#0088FE","#00C49F","#FFBB28","#FF8042"][index%4]} />
))}

</Pie>

<Tooltip/>

</PieChart>

</div>



<div className="chart-box">

<h3>Antibiotic Usage by Drug Class</h3>

<BarChart width={400} height={300} data={drugData}>

<CartesianGrid strokeDasharray="3 3"/>

<XAxis dataKey="name"/>

<YAxis/>

<Tooltip/>

<Bar dataKey="count" fill="#82ca9d"/>

</BarChart>

</div>

</div>



{/* SAFETY CHECKER */}

<div className="checker-box">

<h2>Meat Safety Checker</h2>

<div className="input-row">

<select
value={species}
onChange={(e)=>setSpecies(e.target.value)}
>
<option value="">Select Meat Type</option>
<option value="hen">Chicken</option>
<option value="cow">Beef</option>
<option value="Pig">Pork</option>
<option value="goat">mutton</option>
<option value="sheep">sheep</option>
<option value="buffalo">buffalo</option>

</select>

<select
value={drug}
onChange={(e)=>setDrug(e.target.value)}
>
<option value="">Select Drug</option>
<option value="Enrofloxacin">Enrofloxacin</option>
<option value="Penicillin">Penicillin</option>
<option value="Tetracycline">Tetracycline</option>
<option value="Amoxicillin">Amoxicillin</option>
</select>



<input
type="number"
placeholder="Residue ppm"
value={residue}
onChange={(e)=>setResidue(e.target.value)}
/>
<input
type="date"
value={treatmentDate}
onChange={(e)=>setTreatmentDate(e.target.value)}
/>

<button onClick={checkSafety}>
Check Safety
</button>

</div>


{result && (

<div className="result-card">

<p><b>Drug:</b> {result.drug}</p>
<p><b>Residue:</b> {result.residue}</p>
<p><b>MRL Limit:</b> {result.mrl_limit}</p>
<p><b>Withdrawal Days:</b> {result.withdrawal_days}</p>
<p><b>Safe Slaughter Date:</b> {result.safe_date}</p>

<h3 style={{color: result.status==="Safe"?"green":"red"}}>
Status: {result.status}
</h3>

</div>

)}

</div>



{/* RESIDUE CHART */}

<div className="residue-chart">

<h3>Residue Levels by Drug</h3>

<BarChart width={1000} height={400} data={residueData}>

<CartesianGrid strokeDasharray="3 3"/>

<XAxis dataKey="drug"/>

<YAxis/>

<Tooltip/>

<ReferenceLine
y={MRL_LIMIT}
stroke="red"
strokeWidth={3}
label="MRL Limit"
/>

<Bar dataKey="residue" fill="#ff6b6b"/>

</BarChart>

</div>

</div>

);

}

export default App;