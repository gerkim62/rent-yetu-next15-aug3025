"use client"

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Plus, Send, Edit2, Trash2, Copy, Users, User, Mail } from 'lucide-react';

export default function SMSManagement() {
  const [templates, setTemplates] = useState([
    { id: 1, name: 'Payment Reminder', content: 'Dear [TenantName], your current arrears amount to KES [TenantArrears]. Please clear your balance at your earliest convenience.' },
    { id: 2, name: 'Urgent Notice', content: 'Hello [TenantName], this is an urgent reminder regarding your outstanding balance of KES [TenantArrears]. Please contact us immediately.' }
  ]);

  const [sentMessages, setSentMessages] = useState([
    { 
      id: 1, 
      recipients: 12, 
      message: 'Payment reminder sent', 
      date: '2025-10-05 14:30',
      sentBy: { name: 'John Admin', email: 'john@property.com' },
      recipientList: [
        { name: 'John Kamau', phone: '+254712345678', arrears: 15000 },
        { name: 'Mary Wanjiku', phone: '+254723456789', arrears: 22000 },
        { name: 'Peter Ochieng', phone: '+254734567890', arrears: 18500 },
        { name: 'Jane Akinyi', phone: '+254745678901', arrears: 12000 },
        { name: 'David Mwangi', phone: '+254756789012', arrears: 25000 },
        { name: 'Grace Njeri', phone: '+254767890123', arrears: 30000 },
        { name: 'Samuel Kipchoge', phone: '+254778901234', arrears: 16500 },
        { name: 'Lucy Moraa', phone: '+254789012345', arrears: 19000 },
        { name: 'James Otieno', phone: '+254790123456', arrears: 21000 },
        { name: 'Sarah Wambui', phone: '+254701234567', arrears: 14000 },
        { name: 'Michael Kariuki', phone: '+254712345670', arrears: 27000 },
        { name: 'Ann Chebet', phone: '+254723456780', arrears: 13500 }
      ]
    },
    { 
      id: 2, 
      recipients: 5, 
      message: 'Urgent notice for high arrears', 
      date: '2025-10-04 10:15',
      sentBy: { name: 'Sarah Manager', email: 'sarah@property.com' },
      recipientList: [
        { name: 'Grace Njeri', phone: '+254767890123', arrears: 30000 },
        { name: 'David Mwangi', phone: '+254756789012', arrears: 25000 },
        { name: 'Michael Kariuki', phone: '+254712345670', arrears: 27000 },
        { name: 'Mary Wanjiku', phone: '+254723456789', arrears: 22000 },
        { name: 'James Otieno', phone: '+254789012345', arrears: 21000 }
      ]
    }
  ]);

  const [newTemplate, setNewTemplate] = useState({ name: '', content: '' });
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [sendMessageData, setSendMessageData] = useState({
    recipientType: 'tenants-with-arrears',
    amountOperator: 'gt',
    amount: '',
    messageType: 'template',
    selectedTemplate: '',
    customMessage: ''
  });

  const [openDialog, setOpenDialog] = useState('');
  const [viewingRecipients, setViewingRecipients] = useState(null);

  const variables = ['TenantName', 'TenantArrears', 'PropertyName', 'DueDate', 'UnitNumber'];

  const recipientOptions = [
    { value: 'all-tenants', label: 'All Tenants' },
    { value: 'tenants-with-arrears', label: 'Tenants with Arrears' },
    { value: 'tenants-arrears-amount', label: 'Tenants with Specific Arrears Amount' },
    { value: 'new-tenants', label: 'New Tenants (Last 30 days)' },
    { value: 'active-tenants', label: 'Active Tenants' },
    { value: 'tenants-expiring-lease', label: 'Tenants with Expiring Lease' },
    { value: 'specific-property', label: 'Tenants in Specific Property' },
    { value: 'vacant-properties', label: 'Vacant Properties (Owners)' }
  ];

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.content) {
      setTemplates([...templates, { ...newTemplate, id: templates.length + 1 }]);
      setNewTemplate({ name: '', content: '' });
      setOpenDialog('');
    }
  };

  const handleUpdateTemplate = () => {
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? editingTemplate : t));
      setEditingTemplate(null);
      setOpenDialog('');
    }
  };

  const handleDeleteTemplate = (id) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const handleSendMessage = () => {
    const sampleRecipients = [
      { name: 'John Kamau', phone: '+254712345678', arrears: 15000 },
      { name: 'Mary Wanjiku', phone: '+254723456789', arrears: 22000 },
      { name: 'Peter Ochieng', phone: '+254734567890', arrears: 18500 },
      { name: 'Jane Akinyi', phone: '+254745678901', arrears: 12000 },
      { name: 'David Mwangi', phone: '+254756789012', arrears: 25000 }
    ];
    
    const newMessage = {
      id: sentMessages.length + 1,
      recipients: Math.floor(Math.random() * 20) + 1,
      message: sendMessageData.messageType === 'template' && sendMessageData.selectedTemplate 
        ? templates.find(t => t.id === parseInt(sendMessageData.selectedTemplate))?.name 
        : 'Custom message',
      date: new Date().toLocaleString(),
      sentBy: { name: 'Current User', email: 'user@property.com' },
      recipientList: sampleRecipients.slice(0, Math.floor(Math.random() * 5) + 3)
    };
    setSentMessages([newMessage, ...sentMessages]);
    setSendMessageData({
      recipientType: 'tenants-with-arrears',
      amountOperator: 'gt',
      amount: '',
      messageType: 'template',
      selectedTemplate: '',
      customMessage: ''
    });
    setOpenDialog('');
  };

  const insertVariable = (variable, isEditing = false) => {
    const varText = `[${variable}]`;
    if (isEditing && editingTemplate) {
      setEditingTemplate({
        ...editingTemplate,
        content: editingTemplate.content + varText
      });
    } else {
      setNewTemplate({
        ...newTemplate,
        content: newTemplate.content + varText
      });
    }
  };

  const insertVariableInMessage = (variable) => {
    const varText = `[${variable}]`;
    setSendMessageData({
      ...sendMessageData,
      customMessage: sendMessageData.customMessage + varText
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-1">SMS Management</h1>
          <p className="text-muted-foreground text-sm">Send messages and manage templates</p>
        </div>

        <Tabs defaultValue="messages" className="w-full space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="messages">
              <MessageSquare className="w-4 h-4 mr-2" />
              Messages
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Copy className="w-4 h-4 mr-2" />
              Templates
            </TabsTrigger>
          </TabsList>

          {/* Messages Tab */}
          <TabsContent value="messages" className="mt-0">
            <Card className="border-none shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Sent Messages</CardTitle>
                    <CardDescription className="text-sm">View message history</CardDescription>
                  </div>
                  <Dialog open={openDialog === 'send'} onOpenChange={(open) => setOpenDialog(open ? 'send' : '')}>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm">
                        <Send className="w-4 h-4 mr-2" />
                        Send SMS
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Send SMS to Tenants</DialogTitle>
                        <DialogDescription>
                          Select recipients and compose your message
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-2">
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold">Recipients</Label>
                          <Select value={sendMessageData.recipientType} onValueChange={(value) => setSendMessageData({ ...sendMessageData, recipientType: value })}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select recipients" />
                            </SelectTrigger>
                            <SelectContent>
                              {recipientOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {sendMessageData.recipientType === 'tenants-arrears-amount' && (
                          <div className="grid grid-cols-2 gap-3 p-3 bg-muted rounded-lg">
                            <div className="space-y-1.5">
                              <Label className="text-sm">Condition</Label>
                              <Select value={sendMessageData.amountOperator} onValueChange={(value) => setSendMessageData({ ...sendMessageData, amountOperator: value })}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="gt">Greater than</SelectItem>
                                  <SelectItem value="lt">Less than</SelectItem>
                                  <SelectItem value="eq">Equal to</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-sm">Amount (KES)</Label>
                              <Input 
                                type="number" 
                                placeholder="10000"
                                value={sendMessageData.amount}
                                onChange={(e) => setSendMessageData({ ...sendMessageData, amount: e.target.value })}
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label className="text-sm font-semibold">Message Type</Label>
                          <RadioGroup value={sendMessageData.messageType} onValueChange={(value) => setSendMessageData({ ...sendMessageData, messageType: value })}>
                            <div className="flex items-center space-x-2 p-2.5 border rounded-lg hover:bg-accent">
                              <RadioGroupItem value="template" id="template" />
                              <Label htmlFor="template" className="cursor-pointer flex-1 text-sm">Use Template</Label>
                            </div>
                            <div className="flex items-center space-x-2 p-2.5 border rounded-lg hover:bg-accent">
                              <RadioGroupItem value="custom" id="custom" />
                              <Label htmlFor="custom" className="cursor-pointer flex-1 text-sm">Write Custom Message</Label>
                            </div>
                          </RadioGroup>
                        </div>

                        {sendMessageData.messageType === 'template' ? (
                          <div className="space-y-2">
                            <Label className="text-sm">Select Template</Label>
                            <Select value={sendMessageData.selectedTemplate} onValueChange={(value) => setSendMessageData({ ...sendMessageData, selectedTemplate: value })}>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose a template" />
                              </SelectTrigger>
                              <SelectContent>
                                {templates.map(template => (
                                  <SelectItem key={template.id} value={template.id.toString()}>
                                    {template.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            {sendMessageData.selectedTemplate && (
                              <div className="p-3 bg-muted border border-border rounded-lg">
                                <p className="text-sm text-foreground">
                                  {templates.find(t => t.id === parseInt(sendMessageData.selectedTemplate))?.content}
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <Label className="text-sm">Custom Message</Label>
                            <Textarea 
                              placeholder="Type your message here..."
                              rows={4}
                              value={sendMessageData.customMessage}
                              onChange={(e) => setSendMessageData({ ...sendMessageData, customMessage: e.target.value })}
                            />
                            <div className="flex flex-wrap gap-1.5">
                              <span className="text-xs text-muted-foreground">Insert:</span>
                              {variables.map(variable => (
                                <Badge 
                                  key={variable}
                                  variant="outline" 
                                  className="cursor-pointer hover:bg-accent text-xs py-0"
                                  onClick={() => insertVariableInMessage(variable)}
                                >
                                  [{variable}]
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setOpenDialog('')}>Cancel</Button>
                        <Button onClick={handleSendMessage}>
                          <Send className="w-4 h-4 mr-2" />
                          Send Message
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {sentMessages.map(msg => (
                    <div key={msg.id} className="p-3 border rounded-lg hover:shadow-md transition-shadow bg-background">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <Badge 
                              variant="secondary" 
                              className="cursor-pointer hover:bg-accent transition-colors text-xs"
                              onClick={() => setViewingRecipients(msg)}
                            >
                              <Users className="w-3 h-3 mr-1" />
                              {msg.recipients}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <User className="w-3 h-3" />
                              <span className="font-medium">{msg.sentBy.name}</span>
                              <span className="text-muted-foreground">•</span>
                              <span>{msg.date}</span>
                            </div>
                          </div>
                          <p className="text-sm text-foreground">{msg.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recipients Dialog */}
          <Dialog open={viewingRecipients !== null} onOpenChange={(open) => !open && setViewingRecipients(null)}>
            <DialogContent className="max-w-3xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Message Recipients</DialogTitle>
                <DialogDescription className="flex items-center gap-2 flex-wrap">
                  <span>{viewingRecipients?.message}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {viewingRecipients?.sentBy.name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {viewingRecipients?.sentBy.email}
                  </span>
                </DialogDescription>
              </DialogHeader>
              
              <div className="overflow-y-auto max-h-[60vh]">
                <div className="space-y-2">
                  {viewingRecipients?.recipientList.map((recipient, idx) => (
                    <div key={idx} className="p-3 border rounded-lg hover:bg-muted transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm text-foreground">{recipient.name}</h4>
                          <p className="text-xs text-muted-foreground">{recipient.phone}</p>
                        </div>
                        <Badge variant="destructive" className="ml-4 text-xs">
                          KES {recipient.arrears.toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewingRecipients(null)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Templates Tab */}
          <TabsContent value="templates" className="mt-0">
            <Card className="border-none shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">SMS Templates</CardTitle>
                    <CardDescription className="text-sm">Manage reusable templates</CardDescription>
                  </div>
                  <Dialog open={openDialog === 'create'} onOpenChange={(open) => setOpenDialog(open ? 'create' : '')}>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        New Template
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Create SMS Template</DialogTitle>
                        <DialogDescription>
                          Create a reusable template with dynamic variables
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-2">
                        <div className="space-y-2">
                          <Label className="text-sm">Template Name</Label>
                          <Input 
                            placeholder="e.g., Payment Reminder"
                            value={newTemplate.name}
                            onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm">Template Content</Label>
                          <Textarea 
                            placeholder="Dear [TenantName], your arrears are [TenantArrears]..."
                            rows={5}
                            value={newTemplate.content}
                            onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
                          />
                          <div className="flex flex-wrap gap-1.5">
                            <span className="text-xs text-muted-foreground">Variables:</span>
                            {variables.map(variable => (
                              <Badge 
                                key={variable}
                                variant="outline" 
                                className="cursor-pointer hover:bg-accent text-xs py-0"
                                onClick={() => insertVariable(variable)}
                              >
                                [{variable}]
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setOpenDialog('')}>Cancel</Button>
                        <Button onClick={handleCreateTemplate}>
                          Create Template
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid gap-3 md:grid-cols-2">
                  {templates.map(template => (
                    <Card key={template.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center justify-between text-base">
                          <span>{template.name}</span>
                          <div className="flex gap-1">
                            <Dialog open={openDialog === `edit-${template.id}`} onOpenChange={(open) => {
                              if (open) {
                                setEditingTemplate({ ...template });
                                setOpenDialog(`edit-${template.id}`);
                              } else {
                                setOpenDialog('');
                                setEditingTemplate(null);
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Edit2 className="w-3.5 h-3.5" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Edit Template</DialogTitle>
                                  <DialogDescription>
                                    Update your SMS template
                                  </DialogDescription>
                                </DialogHeader>

                                <div className="space-y-4 py-2">
                                  <div className="space-y-2">
                                    <Label className="text-sm">Template Name</Label>
                                    <Input 
                                      value={editingTemplate?.name || ''}
                                      onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label className="text-sm">Template Content</Label>
                                    <Textarea 
                                      rows={5}
                                      value={editingTemplate?.content || ''}
                                      onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                                    />
                                    <div className="flex flex-wrap gap-1.5">
                                      <span className="text-xs text-muted-foreground">Variables:</span>
                                      {variables.map(variable => (
                                        <Badge 
                                          key={variable}
                                          variant="outline" 
                                          className="cursor-pointer hover:bg-accent text-xs py-0"
                                          onClick={() => insertVariable(variable, true)}
                                        >
                                          [{variable}]
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setOpenDialog('')}>Cancel</Button>
                                  <Button onClick={handleUpdateTemplate}>
                                    Update Template
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>

                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                              onClick={() => handleDeleteTemplate(template.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-xs text-muted-foreground">{template.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}