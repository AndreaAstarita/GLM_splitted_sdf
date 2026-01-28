/**
 * @NApiVersion 2.x
 * @NScriptType Suitelet
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/log', 'N/record', 'N/query'],
/**
 * @param {currentRecord} currentRecord
 * @param {log} log
 * @param {record} record
 */
function(currentRecord, log, record, query) {
   
    /**
     * Definition of the Suitelet script trigger point.
     *
     * @param {Object} context
     * @param {ServerRequest} context.request - Encapsulation of the incoming request
     * @param {ServerResponse} context.response - Encapsulation of the Suitelet response
     * @Since 2015.2
     */
	
	
function Trova_figli(id){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " i.id as disp,  " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perchè non è una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  i.parent = '"+ id +"' "+
	        "  order by i.id ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		//alert('Query lunghezza Item/name: '+sql_check)
		log.debug({
			title: 'query figli:', 
			details: sql_check
		});
		
		log.debug({
			title: 'Risultato query trova figli: ', 
			details: results_check
		});
		
		var figli =new Array();
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			figli.push(row.value.getValue(0));
			alert('figlio: '+row.value.getValue(0));

            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		// --------------------------------------- //
		return figli;
	}
	
	
	
    function onRequest(context) {
    	
    	log.debug({
			title: 'parametri: ', 
			details: context.request.parameters
		});
    	
    	var rec_id = context.request.parameters.ID_rec;
    	
    	var item_figli = Trova_figli(rec_id);
    	
    	for (var i = 0; i < item_figli.length; i++) {
            log.debug('item_f:', item_figli[i]);
            var rec = record.load({
        		
                type: 'inventoryitem', 

                id: item_figli[i],

                isDynamic: true,

            });

            var item_name = rec.getValue({fieldId:'itemid'});

            rec.setValue({

                fieldId: 'upccode',

                value: item_name,

                ignoreFieldChange: true

            });
            rec.save();
            
        } // fine ciclo for
     
    }

    return {
        onRequest: onRequest
    };
    
});
