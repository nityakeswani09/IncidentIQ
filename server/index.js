import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import {validate,deadline,categories,severities,statuses} from './validation.js';
const app=express();
app.use(cors({origin:['http://localhost:5173','http://127.0.0.1:5173']}));
app.use(express.json({limit:'32kb'}));
const schema=new mongoose.Schema({title:{type:String,required:true},description:{type:String,required:true},category:{type:String,enum:categories},severity:{type:String,enum:severities},status:{type:String,enum:statuses},assignee:String,solution:String,dueAt:Date,resolvedAt:Date},{timestamps:true});
const Incident=mongoose.model('Incident',schema);
const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
app.get('/api/incidents',route(async(req,res)=>res.json(await Incident.find().sort({createdAt:-1}))));
app.post('/api/incidents',route(async(req,res)=>{const data=validate(req.body);res.status(201).json(await Incident.create({...data,dueAt:deadline(Date.now(),data.severity),resolvedAt:data.status==='Resolved'?new Date():null}));}));
app.put('/api/incidents/:id',route(async(req,res)=>{const data=validate(req.body);const item=await Incident.findById(req.params.id);if(!item)return res.status(404).json({error:'Incident not found'});Object.assign(item,data,{dueAt:deadline(item.createdAt,data.severity),resolvedAt:data.status==='Resolved'?(item.resolvedAt||new Date()):null});res.json(await item.save());}));
app.delete('/api/incidents/:id',route(async(req,res)=>{const item=await Incident.findByIdAndDelete(req.params.id);if(!item)return res.status(404).json({error:'Incident not found'});res.status(204).end();}));
app.use((err,req,res,next)=>{const clientError=err.name==='CastError'||err.name==='ValidationError'||err.constructor===Error&&['Title','Description','Invalid','Enter'].some(s=>err.message.startsWith(s));res.status(clientError?400:err.status||500).json({error:clientError?err.message:'Request failed'});});
try{await mongoose.connect(process.env.MONGODB_URI);app.listen(process.env.PORT||5000,()=>console.log('MongoDB connected; API running on port '+(process.env.PORT||5000)));}catch(err){console.error('Database connection failed:',err.message);process.exit(1);}
