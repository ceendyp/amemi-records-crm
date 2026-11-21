/**
 * Amemi CRM - when a Recording Session is completed, its Song becomes "Ready".
 * Logic lives in RecordingSessionHandler (one trigger per object, no logic here).
 */
trigger RecordingSessionTrigger on Recording_Session__c (after insert, after update) {
    RecordingSessionHandler.markSongsReady(Trigger.new, Trigger.oldMap);
}
