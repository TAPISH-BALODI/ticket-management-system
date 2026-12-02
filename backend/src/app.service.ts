import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {Model} from 'mongoose';

import {Agents} from './types/Agents';
import {Tickets} from './types/Tickets'


@Injectable(
  
)
export class AppService {

  constructor(
      @InjectModel('Agents') private agentModel :  Model<Agents>,
        @InjectModel('Tickets') private ticketModel :  Model<Tickets>,
  ){}

  async createAgents(agent:Agents) {
    // Add required fields with defaults if not provided
    const agentData = {
      ...agent,
      dateCreated: agent.dateCreated || new Date().toISOString(),
      active: agent.active !== undefined ? agent.active : true,
      description: agent.description || 'No description provided',
      ticketCount: agent.ticketCount || 0
    };
    return await this.agentModel.create(agentData)
  }

  async updateAgent(id: string, agentData: Partial<Agents>) {
    return await this.agentModel.findByIdAndUpdate(id, agentData, { new: true });
  }

  async deleteAgent(id: string) {
    return await this.agentModel.findByIdAndDelete(id);
  }

async getNextAgent(agents:Agents[]) {
  // Find the agent with the least load (minimum ticketCount)
  const agentWithLeastLoad = agents.reduce((minAgent, curAgent) => {
    return curAgent.ticketCount < minAgent.ticketCount ? curAgent : minAgent;
  }, agents[0]);

  return agentWithLeastLoad;
}
  async createTicket(ticket:Tickets) {
    const availableAgents = await this.agentModel.find(ticket.assignedTo
      ? { active: true, name: ticket.assignedTo }
      : { active: true })
    if(availableAgents.length > 0) {
       const assignedAgent = await this.getNextAgent(availableAgents) as Agents;
    await this.agentModel.findOneAndUpdate({email:assignedAgent.email}, { $inc: { ticketCount: 1 } });
      ticket.assignedTo=assignedAgent.name
      // Set to "In Progress" if assigned, or keep status from frontend
      if(!ticket.status || ticket.status === 'New' || ticket.status === 'Assigned') {
        ticket.status = "To Do" as any;
      }
      return await this.ticketModel.create(ticket)
    }
    else
    {
      // If no agents available, keep as "To Do"
      if(!ticket.status || ticket.status === 'New') {
        ticket.status = "To Do" as any;
      }
      return await this.ticketModel.create(ticket);
    }
   
  }

  async getAgents() {
    return await this.agentModel.find()
  }

  async getTickets(req:any, page: number = 1, pageSize: number = 10) {

   const { status, assignedTo, severity, type, sortBy, sprint, priority } = req.query;
    let query={} as any;

    if (status) query.status = status
    if (assignedTo) query.assignedTo = assignedTo
    if (severity) query.severity = severity
    if (type) query.type = type
    if (priority) query.priority = priority
    if (sprint) query['sprint.id'] = sprint

    const allowedSort = ['dateCreated', 'resolvedOn', 'priority', 'position'];
    const field = allowedSort.includes(sortBy) ? sortBy : 'dateCreated';
    const size = Math.min(1000, Math.max(1, Math.floor(Number(pageSize)) || 10));
    const offset = (Math.max(1, Math.floor(Number(page)) || 1) - 1) * size;
    return this.ticketModel.find(query).sort({ [field]: 1, _id: 1 })
      .skip(offset).limit(size).lean().exec();

  }

  async getTicketById(id: string) {
    return await this.ticketModel.findById(id).exec();
  }

  async updateTicket(id: string, updates: Partial<Tickets>) {
    updates['lastModified'] = new Date() as any;
    return await this.ticketModel.findByIdAndUpdate(id, updates, { new: true }).exec();
  }

  async updateTicketPosition(id: string, status: string, position: number) {
    return await this.ticketModel.findByIdAndUpdate(
      id, 
      { status, position, lastModified: new Date() as any }, 
      { new: true }
    ).exec();
  }

  async addComment(id: string, comment: any) {
    return await this.ticketModel.findByIdAndUpdate(
      id,
      { 
        $push: { comments: { ...comment, createdAt: new Date() } },
        lastModified: new Date() as any
      },
      { new: true }
    ).exec();
  }

  async migrateTicketStatuses() {
    // Migrate old status values to new ones
    // Old: New, Assigned, Resolved
    // New: To Do, In Progress, In Review, Done
    
    const statusMapping = {
      'New': 'To Do',
      'Assigned': 'In Progress',
      'Resolved': 'Done'
    };

    let migratedCount = 0;

    for (const [oldStatus, newStatus] of Object.entries(statusMapping)) {
      const result = await this.ticketModel.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      ).exec();
      migratedCount += result.modifiedCount || 0;
    }

    return { 
      success: true, 
      message: `Migrated ${migratedCount} tickets to new status values`,
      migratedCount 
    };
  }

   getHello():string {
    return 'Hello World!';
  }
}
